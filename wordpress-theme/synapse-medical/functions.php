<?php
/**
 * Synapse Medical Centre theme.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'SMC_VER', '1.0.0' );

require get_template_directory() . '/inc/content.php';
require get_template_directory() . '/inc/editor.php';
require get_template_directory() . '/inc/staff.php';
require get_template_directory() . '/inc/transfer.php';

add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'html5', array( 'script', 'style', 'navigation-widgets' ) );
	}
);

function smc_fonts_url() {
	return 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,0..100;1,9..144,300..600,0..100&family=Manrope:wght@400..800&display=swap';
}

function smc_is_designed_page() {
	return is_front_page() || smc_is_about() || smc_is_gallery();
}

add_action(
	'wp_enqueue_scripts',
	function () {
		$uri = get_template_directory_uri();
		wp_enqueue_style( 'smc-fonts', smc_fonts_url(), array(), null );
		wp_enqueue_style( 'smc', $uri . '/assets/css/styles.css', array(), SMC_VER );
		wp_enqueue_script( 'smc-qrcode', $uri . '/assets/js/vendor/qrcode.js', array(), '2.0.4', array( 'strategy' => 'defer', 'in_footer' => false ) );
		wp_enqueue_script( 'smc', $uri . '/assets/js/main.js', array( 'smc-qrcode' ), SMC_VER, array( 'strategy' => 'defer', 'in_footer' => false ) );

		/* The two designed pages don't use block content, so skip the block styles there. */
		if ( smc_is_designed_page() ) {
			foreach ( array( 'wp-block-library', 'wp-block-library-theme', 'global-styles', 'classic-theme-styles' ) as $h ) {
				wp_dequeue_style( $h );
			}
		}
	},
	10
);

add_action(
	'wp_head',
	function () {
		echo "<script>document.documentElement.classList.add('js')</script>\n";
		echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n";
		echo '<meta name="theme-color" content="#071a33">' . "\n";
		if ( ! has_site_icon() ) {
			$img = get_template_directory_uri() . '/assets/img/';
			echo '<link rel="icon" href="' . esc_url( $img . 'favicon-32.png' ) . '" sizes="32x32">';
			echo '<link rel="icon" href="' . esc_url( $img . 'icon-192.png' ) . '" sizes="192x192">';
			echo '<link rel="apple-touch-icon" href="' . esc_url( $img . 'apple-touch-icon.png' ) . '">' . "\n";
		}
	},
	1
);

add_filter(
	'body_class',
	function ( $c ) {
		if ( smc_can_edit() ) {
			$c[] = 'smc-can-edit';
		}
		return $c;
	}
);
