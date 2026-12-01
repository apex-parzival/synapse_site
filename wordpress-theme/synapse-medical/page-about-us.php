<?php
/**
 * About us page (used automatically for the page whose slug is "about-us").
 */
get_header();
$people = smc_list( 'team.people' );
?>
<main id="content">

	<section class="hero hero--page on-dark" aria-labelledby="hero-title">
		<canvas class="hero-net" aria-hidden="true"></canvas>
		<div class="wrap hero-grid">
			<div class="hero-copy">
				<h1 id="hero-title"><span class="line"><span<?php smc_e( 'about.hero.title1' ); ?>><?php smc_t( 'about.hero.title1' ); ?></span></span><span class="line"><span><em<?php smc_e( 'about.hero.title2' ); ?>><?php smc_t( 'about.hero.title2' ); ?></em></span></span></h1>
				<p class="lead" data-hero<?php smc_e( 'about.hero.lead' ); ?>><?php smc_t( 'about.hero.lead' ); ?></p>
				<div class="trust" data-hero>
					<div class="avatars">
						<?php foreach ( array_slice( smc_people_with_photos(), 0, 5 ) as $p ) : ?>
							<a href="#team" aria-label="<?php echo esc_attr( smc_plain_str( $p['name'] ) ); ?>"><img src="<?php echo esc_url( smc_img( $p['photo'] ) ); ?>" alt=""></a>
						<?php endforeach; ?>
					</div>
					<span class="trust-line" aria-hidden="true"></span>
					<svg class="trust-ecg icon" viewBox="0 0 120 40" aria-hidden="true"><path d="M0 22h34l6-8 6 16 8-26 8 32 6-14h52"/></svg>
				</div>
			</div>
			<div class="hero-visual" data-hero>
				<span class="orbit" aria-hidden="true"></span>
				<span class="orbit orbit-2" aria-hidden="true"></span>
				<div class="arch" data-reveal="clip"><img src="<?php echo esc_url( smc_img_url( 'about.hero.image' ) ); ?>" alt="" fetchpriority="high"<?php smc_ei( 'about.hero.image' ); ?>></div>
				<div class="float float--logo"><img src="<?php echo esc_url( smc_img_url( 'brand.logo' ) ); ?>" alt="<?php echo esc_attr( smc_plain( 'brand.name' ) ); ?>"></div>
				<div class="float float--pulse" aria-hidden="true">
					<span class="tile"><?php smc_icon( 'heart' ); ?></span>
					<svg class="ecg icon" viewBox="0 0 120 40"><path d="M0 22h34l6-8 6 16 8-26 8 32 6-14h52"/></svg>
				</div>
				<a class="float float--addr" href="<?php echo esc_url( smc_map_link() ); ?>" target="_blank" rel="noopener">
					<span class="tile"><?php smc_icon( 'pin' ); ?></span>
					<span><?php smc_t( 'contact.address' ); ?></span>
				</a>
			</div>
		</div>
		<svg class="curve" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 110V60C240 10 480 0 720 30s480 70 720 20v60Z"/></svg>
	</section>

	<section class="section on-light" aria-labelledby="team-title">
		<div class="wrap team-band">
			<div data-stagger="120">
				<h2 id="team-title" data-reveal<?php smc_e( 'about.team.title' ); ?>><?php smc_t( 'about.team.title' ); ?></h2>
				<p class="lead" data-reveal<?php smc_e( 'about.team.text' ); ?>><?php smc_t( 'about.team.text' ); ?></p>
			</div>
			<div class="frame-xl" data-reveal="right">
				<div class="photo-main" data-reveal="clip" style="--d:200ms"><img src="<?php echo esc_url( smc_img_url( 'about.team.image' ) ); ?>" alt="" loading="lazy"<?php smc_ei( 'about.team.image' ); ?>></div>
			</div>
		</div>
	</section>

	<section class="section on-light" id="team" style="padding-top:0" aria-label="<?php echo esc_attr( smc_plain( 'about.team.title' ) ); ?>">
		<div class="wrap">
			<div class="people" data-stagger="120"<?php smc_el( 'team.people' ); ?>>
				<?php
				foreach ( $people as $p ) :
					$soon    = '1' === $p['soon'];
					$no_pic  = '' === trim( (string) $p['photo'] );
					$pic_url = ( $soon && $no_pic ) ? smc_img_url( 'brand.logo' ) : smc_img( $p['photo'] );
					?>
					<article class="person<?php echo $soon ? ' person--soon' : ''; ?>" data-reveal<?php smc_item(); ?>>
						<?php smc_fflag( 'soon', $soon ); ?>
						<div class="person-photo">
							<img class="<?php echo ( $soon && $no_pic ) ? 'is-logo' : ''; ?>" src="<?php echo esc_url( $pic_url ); ?>" alt="<?php echo esc_attr( smc_plain_str( $p['name'] ) ); ?>" loading="lazy"<?php smc_fi( 'photo', $p['photo'] ); ?>>
							<span class="role-ico"<?php smc_ficon( 'icon', $p['icon'] ); ?>><?php smc_icon( $p['icon'] ); ?></span>
						</div>
						<div class="person-body">
							<h3<?php smc_f( 'name' ); ?>><?php echo smc_kses( $p['name'] ); // phpcs:ignore ?></h3>
							<span class="role"<?php smc_f( 'role' ); ?>><?php echo smc_kses( $p['role'] ); // phpcs:ignore ?></span>
							<?php if ( $soon || smc_can_edit() ) : ?>
								<p class="soon-pill"><?php smc_icon( 'clock' ); ?><em<?php smc_e( 'team.soon_label' ); ?>><?php smc_t( 'team.soon_label' ); ?></em></p>
							<?php endif; ?>
							<?php if ( '' !== trim( $p['badge'] ) || smc_can_edit() ) : ?>
								<p class="accepting<?php echo '' === trim( $p['badge'] ) ? ' smc-empty' : ''; ?>"><span class="dot is-live"></span><span<?php smc_f( 'badge' ); ?>><?php echo smc_kses( $p['badge'] ); // phpcs:ignore ?></span></p>
							<?php endif; ?>
							<p class="bio"<?php smc_f( 'bio' ); ?>><?php echo smc_kses( $p['bio'] ); // phpcs:ignore ?></p>
						</div>
					</article>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<?php get_template_part( 'template-parts/contact' ); ?>

<?php
get_footer();
