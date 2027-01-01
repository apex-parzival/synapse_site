<?php
/**
 * Home page.
 */
get_header();
$people   = smc_list( 'team.people' );
$hours    = smc_list( 'contact.hours' );
$services = smc_list( 'home.services.items' );
$exp      = smc_list( 'home.expertise.items' );
$exp_raw  = smc_get( 'home.expertise.items' );
/* true when the saved cards already have their own photos (so an empty one means "no photo") */
$exp_has_photo_field = is_array( $exp_raw ) && isset( $exp_raw[0] ) && is_array( $exp_raw[0] ) && array_key_exists( 'photo', $exp_raw[0] );
$about    = smc_about_url();
?>
<main id="content">

	<section class="hero on-dark" aria-labelledby="hero-title">
		<canvas class="hero-net" aria-hidden="true"></canvas>
		<div class="wrap hero-grid">
			<div class="hero-copy">
				<?php if ( $hours ) : ?>
				<p class="status" data-status data-hero>
					<span class="status-ico"><?php smc_icon( 'clock' ); ?></span>
					<span class="dot"></span>
					<span class="txt"><?php echo esc_html( smc_plain_str( $hours[0]['day'] ) . ' ' . smc_plain_str( $hours[0]['time'] ) ); ?></span>
				</p>
				<?php endif; ?>
				<h1 id="hero-title"><span class="line"><span<?php smc_e( 'home.hero.title1' ); ?>><?php smc_t( 'home.hero.title1' ); ?></span></span><span class="line"><span><em<?php smc_e( 'home.hero.title2' ); ?>><?php smc_t( 'home.hero.title2' ); ?></em></span></span></h1>
				<p class="lead" data-hero<?php smc_e( 'home.hero.lead' ); ?>><?php smc_t( 'home.hero.lead' ); ?></p>
				<div class="hero-actions" data-hero>
					<a class="btn btn--primary" href="<?php echo esc_url( $about ); ?>" data-magnetic><span<?php smc_e( 'home.hero.button' ); ?>><?php smc_t( 'home.hero.button' ); ?></span> <span class="btn-ico"><?php smc_icon( 'arrow' ); ?></span></a>
					<a class="btn btn--ghost" href="<?php echo esc_url( smc_tel() ); ?>" data-magnetic><span class="btn-ico"><?php smc_icon( 'phone' ); ?></span><?php echo esc_html( smc_call_label() ); ?></a>
				</div>
				<div class="trust" data-hero>
					<div class="avatars">
						<?php foreach ( array_slice( smc_people_with_photos(), 0, 5 ) as $p ) : ?>
							<a href="<?php echo esc_url( $about . '#team' ); ?>" aria-label="<?php echo esc_attr( smc_plain_str( $p['name'] ) ); ?>"><img src="<?php echo esc_url( smc_img( $p['photo'] ) ); ?>" alt=""></a>
						<?php endforeach; ?>
					</div>
					<span class="trust-line" aria-hidden="true"></span>
					<svg class="trust-ecg icon" viewBox="0 0 120 40" aria-hidden="true"><path d="M0 22h34l6-8 6 16 8-26 8 32 6-14h52"/></svg>
				</div>
			</div>

			<div class="hero-visual" data-hero>
				<span class="orbit" aria-hidden="true"></span>
				<span class="orbit orbit-2" aria-hidden="true"></span>
				<div class="arch" data-reveal="clip"><img src="<?php echo esc_url( smc_img_url( 'home.hero.image' ) ); ?>" alt="" fetchpriority="high"<?php smc_ei( 'home.hero.image' ); ?>></div>
				<div class="float float--logo"><img src="<?php echo esc_url( smc_img_url( 'brand.logo' ) ); ?>" alt="<?php echo esc_attr( smc_plain( 'brand.name' ) ); ?>"></div>
				<a class="float float--qr" href="#contact" data-vcard-download download="synapse-medical-centre.vcf" aria-label="<?php echo esc_attr( smc_plain( 'contact.qr_title' ) ); ?>">
					<span class="float--qr__code" data-qr></span>
					<span class="float--qr__title"<?php smc_e( 'contact.qr_title' ); ?>><?php smc_t( 'contact.qr_title' ); ?></span>
					<span class="float--qr__hint"<?php smc_e( 'contact.qr_hint' ); ?>><?php smc_t( 'contact.qr_hint' ); ?></span>
				</a>
				<a class="float float--addr" href="<?php echo esc_url( smc_map_link() ); ?>" target="_blank" rel="noopener">
					<span class="tile"><?php smc_icon( 'pin' ); ?></span>
					<span><?php smc_t( 'contact.address' ); ?></span>
				</a>
			</div>
		</div>
		<a class="scroll-cue" href="#expertise" aria-label="<?php echo esc_attr( smc_plain( 'home.expertise.title' ) ); ?>"></a>
		<svg class="curve" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 110V60C240 10 480 0 720 30s480 70 720 20v60Z"/></svg>
	</section>

	<section class="section on-light" id="expertise" aria-labelledby="exp-title">
		<div class="wrap">
			<div class="section-head">
				<div><h2 id="exp-title" data-reveal<?php smc_e( 'home.expertise.title' ); ?>><?php smc_t( 'home.expertise.title' ); ?></h2></div>
				<span class="big-ico" data-reveal="scale" aria-hidden="true"><?php smc_icon( 'stethoscope' ); ?></span>
			</div>
			<ul class="bento" data-stagger="90"<?php smc_el( 'home.expertise.items' ); ?>>
				<?php
				$n = count( $exp );
				foreach ( $exp as $i => $it ) :
					?>
					<?php
					/* Each card can have its own photo (empty = no photo). Content saved before
					   cards had photos has no "photo" at all; there the first card falls back to
					   the old single photo (home.expertise.image). */
					$photo = trim( (string) $it['photo'] );
					if ( '' === $photo && 0 === $i && empty( $exp_has_photo_field ) ) {
						$photo = (string) smc_get( 'home.expertise.image' );
					}
					?>
					<li class="tile-card<?php echo esc_attr( smc_bento_class( $i, $n ) ); ?><?php echo '' !== $photo ? ' has-photo' : ''; ?>" data-reveal<?php smc_item(); ?>>
						<?php if ( '' !== $photo || smc_can_edit() ) : ?>
							<div class="bg<?php echo '' === $photo ? ' is-empty' : ''; ?>" aria-hidden="true"><img src="<?php echo esc_url( smc_img( $photo ) ); ?>" alt="" loading="lazy"<?php smc_fi( 'photo', $photo ); ?>></div>
						<?php endif; ?>
						<div class="tile-top"><span class="ico-tile"<?php smc_ficon( 'icon', $it['icon'] ); ?>><?php smc_icon( $it['icon'] ); ?></span><span class="num"><?php echo esc_html( smc_num( $i ) ); ?></span></div>
						<h3<?php smc_f( 'text' ); ?>><?php echo smc_kses( $it['text'] ); // phpcs:ignore ?></h3>
						<svg class="ecg-wide icon" viewBox="0 0 360 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 38h80l12-10 12 20 16-40 16 54 12-24h62l8-6 8 12 8-6h126"/></svg>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	</section>

	<div class="marquee" aria-hidden="true">
		<div class="marquee-track">
			<?php for ( $k = 0; $k < 2; $k++ ) : ?>
				<div class="marquee-group">
					<?php foreach ( $services as $s ) : ?>
						<span><?php echo esc_html( smc_plain_str( $s['text'] ) ); ?></span><?php smc_icon( 'spark' ); ?>
					<?php endforeach; ?>
				</div>
			<?php endfor; ?>
		</div>
	</div>

	<section class="section section--dark on-dark" id="services" aria-labelledby="svc-title">
		<div class="wrap services-layout">
			<div class="services-aside">
				<h2 id="svc-title" data-reveal<?php smc_e( 'home.services.title' ); ?>><?php smc_t( 'home.services.title' ); ?></h2>
				<div class="photo" data-reveal="clip">
					<img src="<?php echo esc_url( smc_img_url( 'home.services.image' ) ); ?>" alt="" loading="lazy"<?php smc_ei( 'home.services.image' ); ?>>
					<span class="badge-ico" aria-hidden="true"><?php smc_icon( 'plus' ); ?></span>
				</div>
			</div>
			<ul class="services-grid" data-stagger="70"<?php smc_el( 'home.services.items' ); ?>>
				<?php foreach ( $services as $i => $s ) : ?>
					<li class="svc" data-reveal<?php smc_item(); ?>><span class="ico-tile"<?php smc_ficon( 'icon', $s['icon'] ); ?>><?php smc_icon( $s['icon'] ); ?></span><h3<?php smc_f( 'text' ); ?>><?php echo smc_kses( $s['text'] ); // phpcs:ignore ?></h3><span class="num"><?php echo esc_html( smc_num( $i ) ); ?></span></li>
				<?php endforeach; ?>
			</ul>
		</div>
	</section>

	<section class="section on-light" id="team" aria-labelledby="team-title">
		<div class="wrap team-split">
			<div class="photo-stack">
				<div class="photo-main" data-reveal="clip"><img src="<?php echo esc_url( smc_img_url( 'home.team.image' ) ); ?>" alt="" loading="lazy"<?php smc_ei( 'home.team.image' ); ?>></div>
				<a class="people-chip" href="<?php echo esc_url( $about . '#team' ); ?>">
					<span class="avatars">
						<?php foreach ( array_slice( smc_people_with_photos(), 0, 5 ) as $p ) : ?>
							<span><img src="<?php echo esc_url( smc_img( $p['photo'] ) ); ?>" alt="<?php echo esc_attr( smc_plain_str( $p['name'] ) ); ?>" loading="lazy"></span>
						<?php endforeach; ?>
					</span>
					<span class="go" aria-hidden="true"><?php smc_icon( 'arrow-ur' ); ?></span>
				</a>
			</div>
			<div data-stagger="120">
				<h2 id="team-title" data-reveal<?php smc_e( 'home.team.title' ); ?>><?php smc_t( 'home.team.title' ); ?></h2>
				<p class="lead" data-reveal<?php smc_e( 'home.team.text' ); ?>><?php smc_t( 'home.team.text' ); ?></p>
				<div data-reveal><a class="btn btn--dark" href="<?php echo esc_url( $about ); ?>" data-magnetic><span<?php smc_e( 'home.team.button' ); ?>><?php smc_t( 'home.team.button' ); ?></span> <span class="btn-ico"><?php smc_icon( 'arrow' ); ?></span></a></div>
			</div>
		</div>
	</section>

	<?php
	/* Gallery preview: the first 6 photos, with a button to the full Gallery page */
	$gallery = smc_gallery_photos();
	if ( $gallery || smc_can_edit() ) :
		$shown = array_slice( $gallery, 0, 6 );
		?>
	<section class="section on-light gallery-preview" id="gallery" aria-labelledby="gal-title">
		<div class="wrap">
			<div class="gallery-head">
				<div>
					<h2 id="gal-title" data-reveal<?php smc_e( 'gallery.title' ); ?>><?php smc_t( 'gallery.title' ); ?></h2>
					<p class="lead" data-reveal<?php smc_e( 'gallery.text' ); ?>><?php smc_t( 'gallery.text' ); ?></p>
				</div>
				<div data-reveal><a class="btn btn--dark" href="<?php echo esc_url( smc_gallery_url() ); ?>" data-magnetic><span<?php smc_e( 'gallery.button' ); ?>><?php smc_t( 'gallery.button' ); ?></span> <span class="btn-ico"><?php smc_icon( 'arrow' ); ?></span></a></div>
			</div>
			<?php if ( $shown ) : ?>
				<ul class="gallery-mosaic gallery-mosaic--n<?php echo (int) count( $shown ); ?>" data-gallery data-stagger="80">
					<?php foreach ( $shown as $g ) : ?>
						<li class="gal-item" data-reveal>
							<a class="gal-link" href="<?php echo esc_url( smc_img( $g['photo'] ) ); ?>" data-gallery-item<?php echo '' === smc_plain_str( $g['caption'] ) ? ' aria-label="View photo"' : ''; ?>>
								<img src="<?php echo esc_url( smc_img( $g['photo'] ) ); ?>" alt="<?php echo esc_attr( smc_plain_str( $g['caption'] ) ); ?>" loading="lazy">
							</a>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
			<?php if ( smc_can_edit() ) : ?>
				<p class="gallery-staff-note">To add, remove, reorder or caption photos, open the <a href="<?php echo esc_url( smc_gallery_url() ); ?>">Gallery page</a> and press <strong>Edit page</strong>.<?php echo $shown ? '' : ' This section stays hidden from visitors until the first photo is added.'; ?></p>
			<?php endif; ?>
		</div>
	</section>
	<?php endif; ?>

	<?php get_template_part( 'template-parts/contact' ); ?>

<?php
get_footer();
