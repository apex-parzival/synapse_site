<?php
/**
 * Appearance → Synapse content: export the website content to a file, or import a file
 * (for example the one exported from the Vercel review copy after the client approved it).
 * Photos in an imported file that live on another website are copied into the Media Library.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'admin_menu',
	function () {
		add_theme_page( 'Synapse content', 'Synapse content', 'manage_options', 'smc-content', 'smc_transfer_page' );
	}
);

function smc_transfer_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$notice = isset( $_GET['smc_notice'] ) ? sanitize_text_field( wp_unslash( $_GET['smc_notice'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	$error  = isset( $_GET['smc_error'] ) ? sanitize_text_field( wp_unslash( $_GET['smc_error'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	?>
	<div class="wrap">
		<h1>Synapse content</h1>
		<?php if ( $notice ) : ?>
			<div class="notice notice-success"><p><?php echo esc_html( $notice ); ?></p></div>
		<?php endif; ?>
		<?php if ( $error ) : ?>
			<div class="notice notice-error"><p><?php echo esc_html( $error ); ?></p></div>
		<?php endif; ?>

		<div class="card" style="max-width:720px">
			<h2>Import content</h2>
			<p>Choose a file made with <strong>Export content</strong> (on this site or on the Vercel review copy). Its text, lists and photos replace the matching parts of this website. Photos stored elsewhere are copied into your Media Library.</p>
			<p>You can go back with <strong>Undo last save</strong> in the staff editor bar, or by importing an export you made earlier.</p>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" enctype="multipart/form-data">
				<?php wp_nonce_field( 'smc_import' ); ?>
				<input type="hidden" name="action" value="smc_import">
				<p><input type="file" name="smc_file" accept=".json,application/json" required></p>
				<p><button class="button button-primary">Import</button></p>
			</form>
		</div>

		<div class="card" style="max-width:720px">
			<h2>Export content</h2>
			<p>Download everything that has been changed on this website as a file, as a backup or to move it to another copy of the site.</p>
			<p><a class="button" href="<?php echo esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=smc_export' ), 'smc_export' ) ); ?>">Download export file</a></p>
		</div>
	</div>
	<?php
}

add_action(
	'admin_post_smc_export',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 'smc_export' );
		$data = get_option( 'smc_content', array() );
		nocache_headers();
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="synapse-content-' . gmdate( 'Y-m-d' ) . '.json"' );
		echo wp_json_encode(
			array(
				'format'   => 'synapse-content',
				'version'  => 1,
				'exported' => gmdate( 'c' ),
				'content'  => is_array( $data ) ? $data : array(),
			),
			JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
		);
		exit;
	}
);

add_action(
	'admin_post_smc_import',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 'smc_import' );
		$back = admin_url( 'themes.php?page=smc-content' );
		$fail = function ( $msg ) use ( $back ) {
			wp_safe_redirect( add_query_arg( 'smc_error', rawurlencode( $msg ), $back ) );
			exit;
		};

		if ( empty( $_FILES['smc_file']['tmp_name'] ) || ! is_uploaded_file( $_FILES['smc_file']['tmp_name'] ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$fail( 'Please choose an export file.' );
		}
		$raw  = file_get_contents( $_FILES['smc_file']['tmp_name'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput, WordPress.WP.AlternativeFunctions
		$file = json_decode( (string) $raw, true );
		if ( ! is_array( $file ) || ( $file['format'] ?? '' ) !== 'synapse-content' || ! isset( $file['content'] ) || ! is_array( $file['content'] ) ) {
			$fail( 'That file is not a Synapse content export.' );
		}

		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$site_host = wp_parse_url( home_url(), PHP_URL_HOST );
		$copied    = array();
		$failed    = 0;
		$image_cb  = function ( $url ) use ( $site_host, &$copied, &$failed ) {
			if ( 0 === strpos( $url, 'img/' ) ) {
				return $url; // Photo that ships with the theme.
			}
			$host = wp_parse_url( $url, PHP_URL_HOST );
			if ( ! $host || $host === $site_host ) {
				return $url; // Already on this site.
			}
			if ( isset( $copied[ $url ] ) ) {
				return $copied[ $url ];
			}
			$src = media_sideload_image( $url, 0, null, 'src' );
			if ( is_wp_error( $src ) ) {
				$failed++;
				return $url; // Keep the original link so nothing disappears.
			}
			$copied[ $url ] = $src;
			return $src;
		};

		$before = get_option( 'smc_content', array() );
		$before = is_array( $before ) ? $before : array();
		$after  = smc_apply_payload( $before, $file['content'], $image_cb );
		if ( $after !== $before ) {
			smc_push_history( $before );
			update_option( 'smc_content', $after );
			smc_purge_page_cache();
		}

		$msg = sprintf( 'Imported %d section(s). %d photo(s) copied into the Media Library.', count( $file['content'] ), count( $copied ) );
		if ( $failed ) {
			$msg .= sprintf( ' %d photo(s) could not be copied and still point to the original address.', $failed );
		}
		wp_safe_redirect( add_query_arg( 'smc_notice', rawurlencode( $msg ), $back ) );
		exit;
	}
);
