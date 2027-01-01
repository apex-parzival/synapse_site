<?php
/**
 * Gallery page (used automatically for the page whose slug is "gallery").
 * Staff add, remove, reorder and caption photos with Edit page; visitors tap a photo
 * to see it full screen (assets/js/main.js, initGallery).
 */
get_header();
$editing = smc_can_edit();
$photos  = $editing ? smc_list( 'gallery.items' ) : smc_gallery_photos();
if ( $editing && ! $photos ) {
	$photos = array( array( 'photo' => '', 'caption' => '' ) ); /* an empty slot to start from */
}
?>
<main id="content">

	<section class="hero hero--page hero--slim on-dark" aria-labelledby="hero-title">
		<canvas class="hero-net" aria-hidden="true"></canvas>
		<div class="wrap">
			<div class="hero-copy">
				<h1 id="hero-title"><span class="line"><span<?php smc_e( 'gallery.title' ); ?>><?php smc_t( 'gallery.title' ); ?></span></span></h1>
				<p class="lead" data-hero<?php smc_e( 'gallery.text' ); ?>><?php smc_t( 'gallery.text' ); ?></p>
			</div>
		</div>
		<svg class="curve" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 110V60C240 10 480 0 720 30s480 70 720 20v60Z"/></svg>
	</section>

	<section class="section on-light gallery-section" aria-label="<?php echo esc_attr( smc_plain( 'gallery.title' ) ); ?>">
		<div class="wrap">
			<?php if ( $photos ) : ?>
				<ul class="gallery-grid" data-gallery data-stagger="60" data-add-label="Add photos" data-bulk-add data-allow-empty<?php smc_el( 'gallery.items' ); ?>>
					<?php
					foreach ( $photos as $g ) :
						$photo   = trim( (string) $g['photo'] );
						$caption = smc_plain_str( $g['caption'] );
						?>
						<li class="gal-item<?php echo '' === $photo ? ' is-empty' : ''; ?>" data-reveal<?php smc_item(); ?>>
							<a class="gal-link" href="<?php echo esc_url( smc_img( $photo ) ); ?>" data-gallery-item<?php echo '' === $caption ? ' aria-label="View photo"' : ''; ?>>
								<img src="<?php echo esc_url( smc_img( $photo ) ); ?>" alt="<?php echo esc_attr( $caption ); ?>" loading="lazy"<?php smc_fi( 'photo', $photo ); ?>>
							</a>
							<?php if ( $editing ) : ?>
								<p class="gal-cap" data-field="caption" data-ph="Caption (optional)"><?php echo smc_kses( $g['caption'] ); // phpcs:ignore ?></p>
							<?php elseif ( '' !== $caption ) : ?>
								<p class="gal-cap"><?php echo smc_kses( $g['caption'] ); // phpcs:ignore ?></p>
							<?php endif; ?>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php else : ?>
				<p class="gallery-empty"><?php smc_icon( 'spark' ); ?><span<?php smc_e( 'gallery.empty' ); ?>><?php smc_t( 'gallery.empty' ); ?></span></p>
			<?php endif; ?>
		</div>
	</section>

	<?php get_template_part( 'template-parts/contact' ); ?>

<?php
get_footer();
