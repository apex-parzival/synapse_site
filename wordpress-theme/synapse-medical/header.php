<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#content">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
<?php get_template_part( 'template-parts/icons' ); ?>

<header class="header">
	<div class="wrap">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<span class="brand-mark"><img src="<?php echo esc_url( smc_img_url( 'brand.logo' ) ); ?>" alt=""<?php smc_ei( 'brand.logo' ); ?>></span>
			<span class="brand-name"<?php smc_e( 'brand.name' ); ?>><?php smc_t( 'brand.name' ); ?></span>
		</a>
		<nav class="nav" aria-label="Main">
			<ul class="nav-links">
				<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"<?php echo is_front_page() ? ' aria-current="page"' : ''; ?><?php smc_e( 'nav.home' ); ?>><?php smc_t( 'nav.home' ); ?></a></li>
				<li><a href="<?php echo esc_url( smc_about_url() ); ?>"<?php echo smc_is_about() ? ' aria-current="page"' : ''; ?><?php smc_e( 'nav.about' ); ?>><?php smc_t( 'nav.about' ); ?></a></li>
				<li><a href="<?php echo esc_url( smc_gallery_url() ); ?>"<?php echo smc_is_gallery() ? ' aria-current="page"' : ''; ?><?php smc_e( 'nav.gallery' ); ?>><?php smc_t( 'nav.gallery' ); ?></a></li>
				<?php if ( is_user_logged_in() ) : ?>
					<li><a class="nav-staff" href="<?php echo esc_url( wp_logout_url( home_url( '/' ) ) ); ?>" aria-label="Log out"><svg class="icon" aria-hidden="true"><use href="#i-logout"/></svg><span>Log out</span></a></li>
				<?php else : ?>
					<li><a class="nav-staff" href="<?php echo esc_url( smc_staff_login_url() ); ?>" rel="nofollow" aria-label="<?php echo esc_attr( smc_plain( 'nav.staff' ) ); ?>"><svg class="icon" aria-hidden="true"><use href="#i-lock"/></svg><span><?php smc_t( 'nav.staff' ); ?></span></a></li>
				<?php endif; ?>
			</ul>
			<a class="nav-cta" href="<?php echo esc_url( smc_tel() ); ?>" data-magnetic aria-label="<?php echo esc_attr( smc_call_label() ); ?>"><span class="ico"><svg class="icon"><use href="#i-phone"/></svg></span><span class="lbl"><?php echo esc_html( smc_call_label() ); ?></span></a>
		</nav>
	</div>
	<div class="holiday-bar" data-holiday-bar data-title="<?php echo esc_attr( smc_plain( 'holidays.title' ) ); ?>" hidden></div>
</header>
