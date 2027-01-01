<?php
/**
 * On-page editor: assets for signed-in staff, and the save / undo endpoints.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! smc_can_edit() ) {
			return;
		}
		wp_enqueue_media();
		$uri = get_template_directory_uri();
		wp_enqueue_style( 'smc-editor', $uri . '/assets/css/editor.css', array( 'smc' ), SMC_VER );
		wp_enqueue_script( 'smc-editor', $uri . '/assets/js/editor.js', array( 'media-views' ), SMC_VER, true );
		$history = get_option( 'smc_content_history', array() );
		wp_localize_script(
			'smc-editor',
			'SMC_EDITOR',
			array(
				'ajax'        => admin_url( 'admin-ajax.php' ),
				'nonce'       => wp_create_nonce( 'smc_save' ),
				'icons'       => smc_icon_names(),
				'canUndo'     => is_array( $history ) && count( $history ) > 0,
				'placeholder' => get_template_directory_uri() . '/assets/img/placeholder.svg',
				'logo'        => smc_img_url( 'brand.logo' ),
				'logout'      => wp_logout_url( home_url( '/' ) ),
				'user'        => wp_get_current_user()->display_name,
			)
		);
	},
	20
);

/*
 * Camera photos are often 20-50 MB. In the on-page editor, the photo library shrinks
 * them in the browser (longest side 2560 px, location data removed) before they upload,
 * so they fit the host's upload size limit and arrive quickly.
 */
add_filter(
	'plupload_default_settings',
	function ( $s ) {
		if ( is_admin() || ! smc_can_edit() ) {
			return $s;
		}
		$s['resize'] = array(
			'width'            => 2560,
			'height'           => 2560,
			'quality'          => 82,
			'preserve_headers' => false,
		);
		/* the size check runs before the shrink, so let big originals through to it;
		   the server still refuses anything that is too big after shrinking */
		if ( isset( $s['filters'] ) && is_array( $s['filters'] ) ) {
			$s['filters']['max_file_size'] = '200mb';
		}
		return $s;
	}
);

/** Clean the HTML a contenteditable element produces before it goes through kses. */
function smc_clean_html( $v ) {
	$v = is_string( $v ) ? $v : '';
	$v = preg_replace( '#<(div|p)[^>]*>#i', '<br>', $v );          // Line breaks some browsers insert.
	$v = preg_replace( '#</(div|p)>#i', '', $v );
	$v = preg_replace( '#(<br\s*/?>\s*)+$#i', '', $v );          // Trailing breaks.
	$v = preg_replace( '#^(\s*<br\s*/?>)+#i', '', $v );          // Leading breaks.
	$v = str_replace( "\xc2\xa0", '&nbsp;', $v );
	return trim( smc_kses( $v ) );
}

/** A calendar date as YYYY-MM-DD, or '' if it isn't a real date. */
function smc_clean_date( $v ) {
	$v = is_string( $v ) ? trim( $v ) : '';
	if ( preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m ) && checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) {
		return $v;
	}
	return '';
}

function smc_clean_img( $v ) {
	$v = is_string( $v ) ? trim( $v ) : '';
	if ( preg_match( '#^img/[A-Za-z0-9._-]+$#', $v ) ) {
		return $v; // Image shipped with the theme.
	}
	if ( preg_match( '#^https?://#i', $v ) ) {
		return esc_url_raw( $v );
	}
	return '';
}

/**
 * Apply an edit payload ({key: value}) to the stored content, cleaning every field.
 * $image_cb (optional) maps each incoming image URL to the URL to store (used by import).
 */
function smc_apply_payload( $data, $payload, $image_cb = null ) {
	$schema = smc_schema();
	$icons  = smc_icon_names();
	$img    = function ( $v ) use ( $image_cb ) {
		$clean = smc_clean_img( $v );
		return ( $image_cb && '' !== $clean ) ? call_user_func( $image_cb, $clean ) : $clean;
	};
	foreach ( (array) $payload as $key => $value ) {
		if ( ! isset( $schema[ $key ] ) ) {
			continue;
		}
		$type = $schema[ $key ]['type'];
		if ( 'text' === $type ) {
			$data[ $key ] = smc_clean_html( $value );
		} elseif ( 'image' === $type ) {
			$v = $img( $value );
			if ( '' !== $v ) {
				$data[ $key ] = $v;
			}
		} elseif ( 'list' === $type && is_array( $value ) ) {
			$items = array();
			foreach ( array_slice( $value, 0, 80 ) as $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}
				$row = array();
				foreach ( $schema[ $key ]['fields'] as $field => $ftype ) {
					$raw = isset( $item[ $field ] ) ? $item[ $field ] : '';
					if ( 'text' === $ftype ) {
						$row[ $field ] = smc_clean_html( $raw );
					} elseif ( 'image' === $ftype ) {
						$row[ $field ] = $img( $raw );
					} elseif ( 'flag' === $ftype ) {
						$row[ $field ] = ( '1' === (string) $raw || true === $raw ) ? '1' : '';
					} elseif ( 'date' === $ftype ) {
						$row[ $field ] = smc_clean_date( $raw );
					} else {
						$row[ $field ] = in_array( $raw, $icons, true ) ? $raw : 'plus';
					}
				}
				$items[] = $row;
			}
			if ( $items ) {
				$data[ $key ] = $items;
			}
		}
	}
	return $data;
}

/** Remember the current content so "Undo last save" can return to it. */
function smc_push_history( $before ) {
	$history   = get_option( 'smc_content_history', array() );
	$history   = is_array( $history ) ? $history : array();
	$history[] = array( 'time' => time(), 'user' => get_current_user_id(), 'data' => $before );
	update_option( 'smc_content_history', array_slice( $history, -15 ), false );
}

add_action( 'wp_ajax_smc_save', 'smc_ajax_save' );
function smc_ajax_save() {
	check_ajax_referer( 'smc_save', 'nonce' );
	if ( ! current_user_can( 'smc_edit_site' ) ) {
		wp_send_json_error( array( 'message' => 'You do not have permission to edit the site.' ), 403 );
	}
	$payload = json_decode( wp_unslash( isset( $_POST['payload'] ) ? $_POST['payload'] : '' ), true ); // phpcs:ignore WordPress.Security -- decoded then sanitized field by field below.
	if ( ! is_array( $payload ) ) {
		wp_send_json_error( array( 'message' => 'Nothing to save.' ), 400 );
	}

	$data   = get_option( 'smc_content', array() );
	$data   = is_array( $data ) ? $data : array();
	$before = $data;
	$data   = smc_apply_payload( $data, $payload );

	if ( $data !== $before ) {
		smc_push_history( $before );
		update_option( 'smc_content', $data );
		smc_purge_page_cache();
	}
	wp_send_json_success( array( 'message' => 'Saved' ) );
}

add_action( 'wp_ajax_smc_undo', 'smc_ajax_undo' );
function smc_ajax_undo() {
	check_ajax_referer( 'smc_save', 'nonce' );
	if ( ! current_user_can( 'smc_edit_site' ) ) {
		wp_send_json_error( array( 'message' => 'You do not have permission to edit the site.' ), 403 );
	}
	$history = get_option( 'smc_content_history', array() );
	if ( ! is_array( $history ) || ! $history ) {
		wp_send_json_error( array( 'message' => 'There is no earlier version to go back to.' ), 400 );
	}
	$last = array_pop( $history );
	update_option( 'smc_content', is_array( $last['data'] ) ? $last['data'] : array() );
	update_option( 'smc_content_history', $history, false );
	smc_purge_page_cache();
	wp_send_json_success( array( 'message' => 'Restored' ) );
}

/**
 * Visitors may be served cached copies of the pages. Saving content does not touch any
 * post, so nudge caches: flush the object cache and fire the "page edited" hook for the
 * two pages, which most page-cache plugins purge on.
 */
function smc_purge_page_cache() {
	wp_cache_flush();
	$ids   = array( (int) get_option( 'page_on_front' ) );
	$about = get_page_by_path( 'about-us' );
	if ( ! $about ) {
		$about = get_page_by_path( 'home-page/about-us' );
	}
	if ( $about ) {
		$ids[] = (int) $about->ID;
	}
	foreach ( array_filter( array_unique( $ids ) ) as $id ) {
		/* Fires the hooks page-cache plugins listen to, without re-saving the page itself. */
		clean_post_cache( $id );
		$post = get_post( $id );
		if ( $post ) {
			do_action( 'edit_post', $id, $post );
		}
	}
	do_action( 'smc_content_saved' );
}
