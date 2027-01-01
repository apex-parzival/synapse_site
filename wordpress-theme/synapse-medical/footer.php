</main>

<footer class="footer">
	<div class="wrap">
		<div class="footer-top">
			<div>
				<img class="footer-logo" src="<?php echo esc_url( smc_img_url( 'brand.logo' ) ); ?>" alt="<?php echo esc_attr( smc_plain( 'brand.name' ) ); ?>" loading="lazy">
				<p class="brand-name"><?php smc_t( 'brand.name' ); ?></p>
			</div>
			<div>
				<h4<?php smc_e( 'footer.menu' ); ?>><?php smc_t( 'footer.menu' ); ?></h4>
				<ul class="footer-links">
					<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php smc_icon( 'arrow' ); ?><?php smc_t( 'nav.home' ); ?></a></li>
					<li><a href="<?php echo esc_url( smc_about_url() ); ?>"><?php smc_icon( 'arrow' ); ?><?php smc_t( 'nav.about' ); ?></a></li>
					<li><a href="<?php echo esc_url( smc_gallery_url() ); ?>"><?php smc_icon( 'arrow' ); ?><?php smc_t( 'nav.gallery' ); ?></a></li>
					<li><a href="#holiday-hours" data-holiday-open><?php smc_icon( 'calendar' ); ?><?php smc_t( 'holidays.title' ); ?></a></li>
				</ul>
			</div>
			<div>
				<h4<?php smc_e( 'footer.connect' ); ?>><?php smc_t( 'footer.connect' ); ?></h4>
				<ul class="footer-contact">
					<li><?php smc_icon( 'pin' ); ?><a href="<?php echo esc_url( smc_map_link() ); ?>" target="_blank" rel="noopener"><?php smc_t( 'contact.address' ); ?></a></li>
					<li><?php smc_icon( 'phone' ); ?><span><?php smc_t( 'contact.phone_label' ); ?>&nbsp;<a href="<?php echo esc_url( smc_tel() ); ?>"><?php smc_t( 'contact.phone' ); ?></a></span></li>
					<li><?php smc_icon( 'fax' ); ?><span><?php smc_t( 'contact.fax' ); ?></span></li>
					<?php if ( smc_email() ) : ?>
						<li><?php smc_icon( 'mail' ); ?><span><?php smc_t( 'contact.email_label' ); ?>&nbsp;<a href="mailto:<?php echo esc_attr( smc_email() ); ?>"><?php smc_t( 'contact.email' ); ?></a></span></li>
					<?php endif; ?>
				</ul>
			</div>
		</div>
		<p class="footer-mega" aria-hidden="true"><?php echo esc_html( smc_plain( 'brand.name' ) ); ?></p>
		<div class="footer-bottom">
			<p<?php smc_e( 'footer.copy' ); ?>><?php smc_t( 'footer.copy' ); ?></p>
			<p><?php
			$parts = array();
			foreach ( smc_list( 'contact.hours' ) as $h ) {
				$parts[] = esc_html( smc_plain_str( $h['day'] ) . ' ' . smc_plain_str( $h['time'] ) );
			}
			echo implode( ' &nbsp;·&nbsp; ', $parts ); // phpcs:ignore WordPress.Security.EscapeOutput -- each part escaped above.
			?></p>
		</div>
	</div>
</footer>

<?php get_template_part( 'template-parts/holidays' ); ?>

<button class="to-top" type="button" aria-label="Back to top">
	<svg viewBox="0 0 56 56" aria-hidden="true"><circle class="track" cx="28" cy="28" r="22"/><circle class="ring" cx="28" cy="28" r="22"/><path class="arr" d="M28 35V21M22 27l6-6 6 6"/></svg>
</button>
<?php wp_footer(); ?>
</body>
</html>
