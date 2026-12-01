<?php
/**
 * Staff account: a "Clinic Staff" role that can edit the website content on the page,
 * a login screen styled like the site, and no access to the rest of wp-admin.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function smc_register_roles() {
	if ( ! get_role( 'smc_staff' ) ) {
		add_role(
			'smc_staff',
			'Clinic Staff',
			array(
				'read'          => true,
				'upload_files'  => true,
				'smc_edit_site' => true,
			)
		);
	}
	foreach ( array( 'administrator', 'editor' ) as $r ) {
		$role = get_role( $r );
		if ( $role && ! $role->has_cap( 'smc_edit_site' ) ) {
			$role->add_cap( 'smc_edit_site' );
		}
	}
}
add_action( 'after_switch_theme', 'smc_register_roles' );
add_action( 'init', 'smc_register_roles' );

function smc_is_staff_only( $user = null ) {
	$user = $user ? $user : wp_get_current_user();
	return $user && $user->exists() && in_array( 'smc_staff', (array) $user->roles, true ) && ! user_can( $user, 'edit_posts' );
}

/* Staff never see the WordPress toolbar on the site. */
add_filter(
	'show_admin_bar',
	function ( $show ) {
		return smc_is_staff_only() ? false : $show;
	}
);

/* Keep staff out of wp-admin (uploads, the media library and their own profile still work). */
add_action(
	'admin_init',
	function () {
		if ( ! smc_is_staff_only() || wp_doing_ajax() ) {
			return;
		}
		global $pagenow;
		if ( in_array( $pagenow, array( 'async-upload.php', 'profile.php', 'media-upload.php' ), true ) ) {
			return;
		}
		wp_safe_redirect( home_url( '/' ) );
		exit;
	}
);

/* After signing in, staff go back to the page they came from (or the home page). */
add_filter(
	'login_redirect',
	function ( $redirect_to, $requested, $user ) {
		if ( $user instanceof WP_User && smc_is_staff_only( $user ) ) {
			if ( $requested && false === strpos( $requested, '/wp-admin' ) ) {
				return $requested;
			}
			return home_url( '/' );
		}
		return $redirect_to;
	},
	10,
	3
);

/* ---------- Login screen styled like the site ---------- */

add_action(
	'login_enqueue_scripts',
	function () {
		wp_enqueue_style( 'smc-fonts', smc_fonts_url(), array(), null );
		wp_enqueue_style( 'smc-login', get_template_directory_uri() . '/assets/css/login.css', array(), SMC_VER );
		$logo = esc_url( smc_img_url( 'brand.logo' ) );
		wp_add_inline_style( 'smc-login', '#login h1 a{background-image:url(' . $logo . ')}' );
	}
);
add_filter( 'login_headerurl', function () { return home_url( '/' ); } );
add_filter( 'login_headertext', function () { return smc_plain( 'brand.name' ); } );
add_filter( 'login_title', function () { return smc_plain( 'nav.staff' ) . ' - ' . smc_plain( 'brand.name' ); } );

/** URL of the "Staff login" tab: sign in, then come back to the current page. */
function smc_staff_login_url() {
	$here = is_singular() ? get_permalink() : home_url( '/' );
	return wp_login_url( $here );
}
