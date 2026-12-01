	<section class="section on-light" id="contact" aria-labelledby="contact-title">
		<div class="wrap contact-grid">
			<div class="contact-card on-dark" data-reveal>
				<h2 id="contact-title"<?php smc_e( 'contact.title' ); ?>><?php smc_t( 'contact.title' ); ?></h2>
				<p class="contact-name"<?php smc_e( 'contact.name' ); ?>><?php smc_t( 'contact.name' ); ?></p>
				<p class="c-row">
					<span class="ico-tile"><?php smc_icon( 'pin' ); ?></span>
					<a href="<?php echo esc_url( smc_map_link() ); ?>" target="_blank" rel="noopener"<?php smc_e( 'contact.address' ); ?>><?php smc_t( 'contact.address' ); ?></a>
				</p>
				<p class="c-row">
					<span class="ico-tile"><?php smc_icon( 'phone' ); ?></span>
					<span><span<?php smc_e( 'contact.phone_label' ); ?>><?php smc_t( 'contact.phone_label' ); ?></span>&nbsp;<a href="<?php echo esc_url( smc_tel() ); ?>"<?php smc_e( 'contact.phone' ); ?>><?php smc_t( 'contact.phone' ); ?></a></span>
				</p>
				<p class="c-row">
					<span class="ico-tile"><?php smc_icon( 'fax' ); ?></span>
					<span<?php smc_e( 'contact.fax' ); ?>><?php smc_t( 'contact.fax' ); ?></span>
				</p>
				<?php if ( smc_email() || smc_can_edit() ) : ?>
				<p class="c-row">
					<span class="ico-tile"><?php smc_icon( 'mail' ); ?></span>
					<span><span<?php smc_e( 'contact.email_label' ); ?>><?php smc_t( 'contact.email_label' ); ?></span>&nbsp;<a href="mailto:<?php echo esc_attr( smc_email() ); ?>"<?php smc_e( 'contact.email' ); ?>><?php smc_t( 'contact.email' ); ?></a></span>
				</p>
				<?php endif; ?>
				<div class="c-row c-row--hours">
					<span class="ico-tile"><?php smc_icon( 'clock' ); ?></span>
					<div class="hours">
						<span class="hours-title"<?php smc_e( 'contact.timings' ); ?>><?php smc_t( 'contact.timings' ); ?></span>
						<ul<?php smc_el( 'contact.hours' ); ?>>
							<?php foreach ( smc_list( 'contact.hours' ) as $h ) : ?>
								<li data-hours<?php smc_item(); ?>><span class="d"><span class="dot"></span><span<?php smc_f( 'day' ); ?>><?php echo smc_kses( $h['day'] ); // phpcs:ignore ?></span></span> <span class="t"<?php smc_f( 'time' ); ?>><?php echo smc_kses( $h['time'] ); // phpcs:ignore ?></span></li>
							<?php endforeach; ?>
						</ul>
						<p class="next-closure" data-next-closure hidden></p>
					</div>
				</div>
				<div class="c-qr" data-vcard
					data-name="<?php echo esc_attr( smc_plain( 'contact.name' ) ); ?>"
					data-address="<?php echo esc_attr( smc_plain( 'contact.address' ) ); ?>"
					data-phone="<?php echo esc_attr( substr( smc_tel(), 4 ) ); ?>"
					data-fax="<?php echo esc_attr( smc_fax_number() ); ?>"
					data-email="<?php echo esc_attr( smc_email() ); ?>"
					data-url="<?php echo esc_url( home_url( '/' ) ); ?>"
					data-hours="<?php echo esc_attr( smc_hours_line() ); ?>">
					<a class="c-qr__code" href="#" data-qr data-vcard-download download="synapse-medical-centre.vcf" aria-label="<?php echo esc_attr( smc_plain( 'contact.qr_button' ) ); ?>"></a>
					<div class="c-qr__body">
						<p class="c-qr__title"<?php smc_e( 'contact.qr_title' ); ?>><?php smc_t( 'contact.qr_title' ); ?></p>
						<p class="c-qr__text"<?php smc_e( 'contact.qr_text' ); ?>><?php smc_t( 'contact.qr_text' ); ?></p>
						<a class="c-qr__btn" href="#" data-vcard-download download="synapse-medical-centre.vcf"><?php smc_icon( 'users' ); ?><span<?php smc_e( 'contact.qr_button' ); ?>><?php smc_t( 'contact.qr_button' ); ?></span></a>
					</div>
				</div>
			</div>
			<div class="map" data-reveal="clip" style="--d:150ms">
				<iframe title="Google Map" src="<?php echo esc_url( smc_map_embed() ); ?>" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
				<a class="map-pin" href="<?php echo esc_url( smc_map_link() ); ?>" target="_blank" rel="noopener"><span class="tile"><?php smc_icon( 'pin' ); ?></span><?php echo esc_html( smc_plain( 'contact.name' ) ); ?></a>
			</div>
		</div>
	</section>
