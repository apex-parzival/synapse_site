<?php
/**
 * Site content: schema, defaults (the original wording of the site) and helpers.
 *
 * Everything staff can edit is stored in one option, `smc_content`, keyed by the
 * names below. Anything not yet edited falls back to the default here.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Icons staff can choose from (ids of <symbol>s in template-parts/icons.php). */
function smc_icon_names() {
	return array( 'stethoscope', 'heart-pulse', 'heart', 'network', 'hands', 'bulb', 'shield', 'female', 'brain', 'leaf', 'clipboard', 'thermo', 'pulse', 'smile', 'users', 'pill', 'eye', 'calendar', 'plus', 'briefcase', 'desk', 'clock', 'building', 'phone', 'mail', 'pin', 'spark' );
}

function smc_schema() {
	static $s = null;
	if ( null !== $s ) {
		return $s;
	}
	$text  = function ( $v ) { return array( 'type' => 'text', 'default' => $v ); };
	$image = function ( $v ) { return array( 'type' => 'image', 'default' => $v ); };
	$list  = function ( $fields, $items ) { return array( 'type' => 'list', 'fields' => $fields, 'default' => $items ); };

	$s = array(
		/* Brand & navigation */
		'brand.name'           => $text( 'Synapse Medical Centre' ),
		'brand.logo'           => $image( 'img/logo.png' ),
		'nav.home'             => $text( 'Home' ),
		'nav.about'            => $text( 'About us' ),
		'nav.staff'            => $text( 'Staff login' ),
		'nav.gallery'          => $text( 'Gallery' ),

		/* Home: hero */
		'home.hero.title1'     => $text( 'Dedicated to' ),
		'home.hero.title2'     => $text( 'serving you' ),
		'home.hero.lead'       => $text( 'At <strong>Synapse Medical Centre</strong>, we are dedicated to enhancing our patients’ quality of life through a preventative and evidence based practice of medicine and chronic disease management.' ),
		'home.hero.button'     => $text( 'Learn More' ),
		'home.hero.image'      => $image( 'img/care-lg.jpg' ),

		/* Home: expertise */
		'home.expertise.title' => $text( 'Our <em>expertise</em>' ),
		'home.expertise.image' => $image( 'img/hands-lg.jpg' ),
		'home.expertise.items' => $list(
			array( 'text' => 'text', 'icon' => 'icon', 'photo' => 'image' ),
			array(
				array( 'text' => 'Treat a wide range of medical conditions', 'icon' => 'stethoscope', 'photo' => 'img/hands-lg.jpg' ),
				array( 'text' => 'Coordinate care with other professionals', 'icon' => 'network', 'photo' => 'img/clinicians.jpg' ),
				array( 'text' => 'Comprehensive Patient Care including medical and emotional needs', 'icon' => 'heart-pulse', 'photo' => 'img/corridor.jpg' ),
				array( 'text' => 'Build long term relationships with patients', 'icon' => 'hands', 'photo' => 'img/doctor-patient.jpg' ),
				array( 'text' => 'Provide information and techniques to help patients take control their health', 'icon' => 'bulb', 'photo' => 'img/laptop.jpg' ),
				array( 'text' => 'Focus on preventing illness as well as treating it', 'icon' => 'shield', 'photo' => '' ),
			)
		),

		/* Home: services */
		'home.services.title'  => $text( 'Our <em>services</em>' ),
		'home.services.image'  => $image( 'img/stethoscope.jpg' ),
		'home.services.items'  => $list(
			array( 'text' => 'text', 'icon' => 'icon' ),
			array(
				array( 'text' => 'Women’s Health', 'icon' => 'female' ),
				array( 'text' => 'Psychiatry Services', 'icon' => 'brain' ),
				array( 'text' => 'Wellness visits', 'icon' => 'leaf' ),
				array( 'text' => 'Physical exams', 'icon' => 'clipboard' ),
				array( 'text' => 'Sick visits', 'icon' => 'thermo' ),
				array( 'text' => 'Chronic disease management', 'icon' => 'pulse' ),
				array( 'text' => 'Preventive care', 'icon' => 'shield' ),
				array( 'text' => 'Behavioral Health', 'icon' => 'smile' ),
				array( 'text' => 'Coordination of care', 'icon' => 'network' ),
			)
		),

		/* Home: team teaser */
		'home.team.title'      => $text( 'Our professional <em>team</em>' ),
		'home.team.text'       => $text( 'With a dedicated team of professionals we are here to guide our patients and their families at every step of the way through their health journey with a focus on patient centered care, responsive service and treatment outcomes' ),
		'home.team.button'     => $text( 'Learn More' ),
		'home.team.image'      => $image( 'img/team-clinic-lg.jpg' ),

		/* About: hero + team intro */
		'about.hero.title1'    => $text( 'Dedicated to' ),
		'about.hero.title2'    => $text( 'serving you' ),
		'about.hero.lead'      => $text( 'At <strong>Synapse Medical Centre</strong>, we are dedicated to enhancing our patients quality of life through a preventative and evidence based practice of medicine and chronic disease management. <br>We understand how closely your health is tied to your work and family life and are committed to helping you and your family needs for a lifetime.' ),
		'about.hero.image'     => $image( 'img/hands-lg.jpg' ),
		'about.team.title'     => $text( 'Our <em>Team</em>' ),
		'about.team.text'      => $text( 'With a dedicated team of professionals we are here to guide our patients and their families at every step of the way through their health journey with a focus on patient centered care, responsive service and treatment outcomes' ),
		'about.team.image'     => $image( 'img/team-clinic-lg.jpg' ),

		/* Team members (About page cards, and the photo row on Home) */
		'team.people'          => $list(
			array( 'photo' => 'image', 'name' => 'text', 'role' => 'text', 'badge' => 'text', 'bio' => 'text', 'icon' => 'icon', 'soon' => 'flag' ),
			array(
				array(
					'photo' => 'img/raghu-dandugula.avif',
					'name'  => 'Raghu Dandugula<span class="creds">, MD, CCFP</span>',
					'role'  => 'Family Physician',
					'badge' => '',
					'bio'   => 'Dr Dandugula, also known as Dr D, is a certified Primary Care Physician. He has undergone extensive training spanning a number of countries including India, United Kingdom, and Canada. He believes in compassionate and patient centered care.',
					'icon'  => 'stethoscope',
				),
				array(
					'photo' => 'img/obianuju-unaigwe.jpg',
					'name'  => 'Dr.Obianuju Unaigwe (Dr.Obi), <br><span class="creds">MBBS, LMCC, CCFP</span>',
					'role'  => 'Family Physician',
					'badge' => 'Accepting new patients for appointments.',
					'bio'   => 'Dr. Obi is a compassionate and experienced Family Physician with over 7 years of medical practice, both internationally and in Calgary, Alberta. As a certified member of the Canadian College of Family Physicians (CCFP), Dr. Obi offers comprehensive care across all stages of life.',
					'icon'  => 'stethoscope',
				),
				array(
					'photo' => 'img/lovepreet-kaur.avif',
					'name'  => 'Lovepreet Kaur',
					'role'  => 'Practice Manager',
					'badge' => '',
					'bio'   => 'LovePreet brings her expertise in patient management and clinic operation. A versatile professional who thrives on building lasting relations with our clientele and provides exceptional expertise in management of day to day activities at our medical centre.',
					'icon'  => 'briefcase',
				),
				array(
					'photo' => 'img/blanche-vigare.jpg',
					'name'  => 'Blanche Vigare',
					'role'  => 'Front Office Manager',
					'badge' => '',
					'bio'   => 'Blanche with over a decade of experience in customer service in healthcare. She brings her passion to achieve excellence in child and elderly care. Her personal experiences shape her deeper understanding of patients’ emotions and needs, ensuring they are valued and engaged during their visits with us.',
					'icon'  => 'desk',
				),
			)
		),

		/* Label on team cards switched to "Coming soon" */
		'team.soon_label'      => $text( 'Profile coming soon' ),

		/* Contact (both pages) */
		'contact.title'        => $text( 'Connect with <em>us</em>' ),
		'contact.name'         => $text( 'Synapse Medical Centre' ),
		'contact.address'      => $text( '14339, Macleod Trail SW, Calgary T2Y 1M7' ),
		'contact.phone_label'  => $text( 'Call:' ),
		'contact.phone'        => $text( '587-355-5492' ),
		'contact.fax'          => $text( 'Fax: 855-564-1210' ),
		'contact.email_label'  => $text( 'Email:' ),
		'contact.email'        => $text( 'support@synapsemedicalcentre.ca' ),
		'contact.timings'      => $text( 'Timings:' ),
		'contact.qr_title'     => $text( 'Save our contact' ),
		'contact.qr_text'      => $text( 'Scan with your phone camera to add our name, address, phone, fax and email to your contacts.' ),
		'contact.qr_button'    => $text( 'Add to contacts' ),
		'contact.qr_hint'      => $text( 'Tap or scan to save' ),
		'contact.hours'        => $list(
			array( 'day' => 'text', 'time' => 'text' ),
			array(
				array( 'day' => 'Monday to Friday:', 'time' => '8:30 AM to 6:30 PM' ),
				array( 'day' => 'Saturday:', 'time' => '8:30 AM to 5:00 PM' ),
			)
		),

		/* Holiday hours: closures and reduced hours (banner, next closure, footer list) */
		'holidays.title'       => $text( 'Holiday hours' ),
		'holidays.items'       => $list(
			array( 'name' => 'text', 'start' => 'date', 'end' => 'date', 'hours' => 'text', 'confirmed' => 'flag' ),
			array(
				array( 'name' => 'New Year’s Day', 'start' => '2026-01-01', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Alberta Family Day', 'start' => '2026-02-16', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Good Friday', 'start' => '2026-04-03', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Victoria Day', 'start' => '2026-05-18', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Canada Day', 'start' => '2026-07-01', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Labour Day', 'start' => '2026-09-07', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Thanksgiving Day', 'start' => '2026-10-12', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Remembrance Day', 'start' => '2026-11-11', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'National holiday', 'start' => '2026-12-05', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Christmas Day', 'start' => '2026-12-25', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'New Year’s Day', 'start' => '2027-01-01', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Alberta Family Day', 'start' => '2027-02-15', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Good Friday', 'start' => '2027-03-26', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Victoria Day', 'start' => '2027-05-24', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Canada Day', 'start' => '2027-07-01', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Labour Day', 'start' => '2027-09-06', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Thanksgiving Day', 'start' => '2027-10-11', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Remembrance Day', 'start' => '2027-11-11', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Christmas Day', 'start' => '2027-12-25', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'New Year’s Day', 'start' => '2028-01-01', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Alberta Family Day', 'start' => '2028-02-21', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Good Friday', 'start' => '2028-04-14', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Victoria Day', 'start' => '2028-05-22', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Canada Day', 'start' => '2028-07-01', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Labour Day', 'start' => '2028-09-04', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Thanksgiving Day', 'start' => '2028-10-09', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Remembrance Day', 'start' => '2028-11-11', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
				array( 'name' => 'Christmas Day', 'start' => '2028-12-25', 'end' => '', 'hours' => '', 'confirmed' => '1' ),
			)
		),

		/* Gallery: preview of the first 6 photos on Home + the full Gallery page */
		'gallery.title'        => $text( 'Gallery' ),
		'gallery.text'         => $text( 'A look inside Synapse Medical Centre.' ),
		'gallery.button'       => $text( 'View gallery' ),
		'gallery.empty'        => $text( 'Photos coming soon.' ),
		'gallery.items'        => $list(
			array( 'photo' => 'image', 'caption' => 'text' ),
			/* the clinic's own photos (team, clinic rooms, staff); first 6 = the Home mosaic */
			array(
				array( 'photo' => 'img/gallery-01.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-02.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-03.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-04.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-05.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-06.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-07.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-08.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-09.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-10.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-11.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-12.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-13.jpg', 'caption' => '' ),
				array( 'photo' => 'img/gallery-14.jpg', 'caption' => '' ),
			)
		),

		/* Footer */
		'footer.menu'          => $text( 'Menu' ),
		'footer.connect'       => $text( 'Connect with us' ),
		'footer.copy'          => $text( '© 2026 Synapse Medical Centre' ),
	);
	return $s;
}

/* ---------- Reading ---------- */

function smc_data() {
	static $d = null;
	if ( null === $d ) {
		$d = get_option( 'smc_content', array() );
		if ( ! is_array( $d ) ) {
			$d = array();
		}
	}
	return $d;
}

function smc_get( $key ) {
	$data   = smc_data();
	$schema = smc_schema();
	if ( array_key_exists( $key, $data ) ) {
		return $data[ $key ];
	}
	return isset( $schema[ $key ] ) ? $schema[ $key ]['default'] : '';
}

function smc_allowed_html() {
	return array(
		'strong' => array(),
		'b'      => array(),
		'em'     => array(),
		'i'      => array(),
		'br'     => array(),
		'span'   => array( 'class' => true ),
		'a'      => array( 'href' => true, 'target' => true, 'rel' => true ),
	);
}

function smc_kses( $v ) {
	return wp_kses( (string) $v, smc_allowed_html() );
}

/** Echo a text value (limited HTML). */
function smc_t( $key ) {
	echo smc_kses( smc_get( $key ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- sanitized by wp_kses.
}

/** A text value as plain text (for attributes, links, the map). */
function smc_plain( $key ) {
	return trim( html_entity_decode( wp_strip_all_tags( (string) smc_get( $key ) ), ENT_QUOTES, 'UTF-8' ) );
}

function smc_plain_str( $v ) {
	return trim( html_entity_decode( wp_strip_all_tags( (string) $v ), ENT_QUOTES, 'UTF-8' ) );
}

/** Resolve an image value: theme-relative (img/...) or absolute URL. */
function smc_img( $v ) {
	$v = (string) $v;
	if ( '' === $v ) {
		return get_template_directory_uri() . '/assets/img/placeholder.svg';
	}
	if ( preg_match( '#^(https?:)?//#i', $v ) || '/' === $v[0] ) {
		return $v;
	}
	return get_template_directory_uri() . '/assets/' . ltrim( $v, '/' );
}

function smc_img_url( $key ) {
	return smc_img( smc_get( $key ) );
}

function smc_list( $key ) {
	$schema = smc_schema();
	$v      = smc_get( $key );
	if ( ! is_array( $v ) || ! isset( $schema[ $key ]['fields'] ) ) {
		return array();
	}
	$out = array();
	foreach ( $v as $item ) {
		$row = array();
		foreach ( $schema[ $key ]['fields'] as $f => $type ) {
			$row[ $f ] = isset( $item[ $f ] ) ? $item[ $f ] : '';
		}
		$out[] = $row;
	}
	return $out;
}

/* ---------- Edit-mode attributes (only printed for signed-in staff) ---------- */

function smc_can_edit() {
	return is_user_logged_in() && current_user_can( 'smc_edit_site' );
}

/** data-edit="key" on an element whose text is the value of `key`. */
function smc_e( $key ) {
	if ( smc_can_edit() ) {
		echo ' data-edit="' . esc_attr( $key ) . '"';
	}
}

/** data-edit-img on an <img> showing the image `key`. */
function smc_ei( $key ) {
	if ( smc_can_edit() ) {
		echo ' data-edit-img="' . esc_attr( $key ) . '" data-val="' . esc_attr( smc_get( $key ) ) . '"';
	}
}

/** List container. */
function smc_el( $key ) {
	if ( smc_can_edit() ) {
		echo ' data-edit-list="' . esc_attr( $key ) . '"';
	}
}

/** Field inside a list item. */
function smc_f( $field ) {
	if ( smc_can_edit() ) {
		echo ' data-field="' . esc_attr( $field ) . '"';
	}
}

function smc_fi( $field, $raw ) {
	if ( smc_can_edit() ) {
		echo ' data-field-img="' . esc_attr( $field ) . '" data-val="' . esc_attr( $raw ) . '"';
	}
}

function smc_ficon( $field, $icon ) {
	if ( smc_can_edit() ) {
		echo ' data-field-icon="' . esc_attr( $field ) . '" data-icon="' . esc_attr( $icon ) . '"';
	}
}

/** Hidden on/off value inside a list item (e.g. "coming soon"). */
function smc_fflag( $field, $on ) {
	if ( smc_can_edit() ) {
		echo '<span hidden data-field-flag="' . esc_attr( $field ) . '" data-flag="' . ( $on ? '1' : '' ) . '"></span>';
	}
}

/** Team members with a real photo who aren't "coming soon" (for the photo rows). */
function smc_people_with_photos() {
	return array_values(
		array_filter(
			smc_list( 'team.people' ),
			function ( $p ) {
				return '' === $p['soon'] && '' !== trim( (string) $p['photo'] );
			}
		)
	);
}

/** A date shown to visitors; in edit mode it becomes a date picker. */
function smc_fdate( $field, $raw ) {
	if ( smc_can_edit() ) {
		echo ' data-field-date="' . esc_attr( $field ) . '" data-val="' . esc_attr( $raw ) . '"';
	}
}

/** "Saturday, December 5" (optionally with the year) for a YYYY-MM-DD date. */
function smc_fmt_date( $ymd ) {
	$d = DateTime::createFromFormat( '!Y-m-d', (string) $ymd );
	return $d ? $d->format( 'l, m/d/Y' ) : ''; // "Saturday, 12/05/2026"
}

/** Holiday closures sorted by date. Visitors only get confirmed ones. */
function smc_holidays( $include_unconfirmed = false ) {
	$items = array_filter(
		smc_list( 'holidays.items' ),
		function ( $h ) use ( $include_unconfirmed ) {
			return '' !== $h['start'] && ( $include_unconfirmed || '1' === $h['confirmed'] );
		}
	);
	usort(
		$items,
		function ( $a, $b ) {
			return strcmp( $a['start'], $b['start'] );
		}
	);
	return array_values( $items );
}

function smc_item() {
	if ( smc_can_edit() ) {
		echo ' data-item';
	}
}

/* ---------- Small output helpers ---------- */

function smc_icon( $name ) {
	if ( ! in_array( $name, smc_icon_names(), true ) && ! in_array( $name, array( 'arrow', 'arrow-ur', 'fax' ), true ) ) {
		$name = 'plus';
	}
	echo '<svg class="icon" aria-hidden="true"><use href="#i-' . esc_attr( $name ) . '"/></svg>';
}

function smc_tel() {
	$digits = preg_replace( '/\D+/', '', smc_plain( 'contact.phone' ) );
	if ( 10 === strlen( $digits ) ) {
		$digits = '1' . $digits;
	}
	return 'tel:+' . $digits;
}

/** The email address as plain text, or '' if it isn't a valid address. */
function smc_email() {
	$e = sanitize_email( smc_plain( 'contact.email' ) );
	return is_email( $e ) ? $e : '';
}

/** The fax number as tel:+1… digits for the contact card, or ''. */
function smc_fax_number() {
	$digits = preg_replace( '/\D+/', '', smc_plain( 'contact.fax' ) );
	if ( 10 === strlen( $digits ) ) {
		$digits = '1' . $digits;
	}
	return strlen( $digits ) >= 10 ? '+' . $digits : '';
}

/** Opening hours on one line, for the contact card's note. */
function smc_hours_line() {
	$parts = array();
	foreach ( smc_list( 'contact.hours' ) as $h ) {
		$parts[] = smc_plain_str( $h['day'] ) . ' ' . smc_plain_str( $h['time'] );
	}
	return implode( '; ', $parts );
}

function smc_call_label() {
	return smc_plain( 'contact.phone_label' ) . ' ' . smc_plain( 'contact.phone' );
}

function smc_map_link() {
	return 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode( smc_plain( 'contact.address' ) );
}

function smc_map_embed() {
	return 'https://www.google.com/maps?q=' . rawurlencode( smc_plain( 'contact.address' ) ) . '&output=embed&hl=en-US&z=13';
}

function smc_num( $i ) {
	return str_pad( (string) ( $i + 1 ), 2, '0', STR_PAD_LEFT );
}

function smc_about_url() {
	$p = get_page_by_path( 'about-us' );
	if ( ! $p ) {
		$p = get_page_by_path( 'home-page/about-us' );
	}
	if ( ! $p ) {
		$found = get_posts( array( 'post_type' => 'page', 'name' => 'about-us', 'numberposts' => 1 ) );
		$p     = $found ? $found[0] : null;
	}
	return $p ? get_permalink( $p ) : home_url( '/about-us/' );
}

function smc_is_about() {
	return is_page( 'about-us' );
}

/* ---------- Gallery ---------- */

function smc_gallery_url() {
	$p = get_page_by_path( 'gallery' );
	return $p ? get_permalink( $p ) : home_url( '/gallery/' );
}

function smc_is_gallery() {
	return is_page( 'gallery' );
}

/** Gallery photos that have a picture (rows without one are skipped). */
function smc_gallery_photos() {
	return array_values(
		array_filter(
			smc_list( 'gallery.items' ),
			function ( $g ) {
				return '' !== trim( (string) $g['photo'] );
			}
		)
	);
}

/**
 * The Gallery page is a normal WordPress page with the slug "gallery" (its layout comes
 * from page-gallery.php). Create it once if it doesn't exist yet, so the menu link works
 * right after the theme is switched on.
 */
function smc_ensure_gallery_page() {
	if ( get_option( 'smc_gallery_page_done' ) ) {
		return;
	}
	if ( ! get_page_by_path( 'gallery' ) ) {
		$id = wp_insert_post(
			array(
				'post_type'   => 'page',
				'post_status' => 'publish',
				'post_title'  => 'Gallery',
				'post_name'   => 'gallery',
			)
		);
		if ( ! $id || is_wp_error( $id ) ) {
			return; /* try again on the next visit */
		}
	}
	update_option( 'smc_gallery_page_done', 1, false );
}
add_action( 'after_switch_theme', 'smc_ensure_gallery_page' );
add_action( 'init', 'smc_ensure_gallery_page' );

/** Layout class for an expertise card (first = photo card, last fills the row). */
function smc_bento_class( $i, $n ) {
	if ( 0 === $i ) {
		return ' tile-card--photo';
	}
	if ( $i === $n - 1 && $n > 1 ) {
		$col = $n % 3;
		if ( 0 === $col ) {
			return ' tile-card--wide';
		}
		if ( 1 === $col ) {
			return ' tile-card--span2';
		}
	}
	return '';
}
