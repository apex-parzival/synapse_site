<?php
/**
 * "Holiday hours" dialog: the full list of confirmed closures, half days and changed hours.
 * Each entry's hours are stored as text: empty = closed all day, "Half day: 8:30 AM to 12:30 PM",
 * or changed hours such as "10:00 AM to 4:00 PM" (staff pick these with the editor's hours picker).
 * The banner under the navigation and the "next closure" line beside the opening hours
 * are worked out in the browser (assets/js/main.js) from the data on these list items,
 * so they stay correct even when the page is served from a cache.
 */
$editing  = smc_can_edit();
$holidays = smc_holidays( $editing );
?>
<dialog class="holiday-dialog" id="holiday-hours" aria-labelledby="holiday-title">
	<div class="holiday-dialog__head">
		<span class="ico-tile"><?php smc_icon( 'calendar' ); ?></span>
		<h2 id="holiday-title"<?php smc_e( 'holidays.title' ); ?>><?php smc_t( 'holidays.title' ); ?></h2>
		<button type="button" class="holiday-dialog__close" data-holiday-close aria-label="Close">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
		</button>
	</div>
	<p class="holiday-dialog__regular"><?php smc_icon( 'clock' ); ?><span><?php
	$parts = array();
	foreach ( smc_list( 'contact.hours' ) as $h ) {
		$parts[] = esc_html( smc_plain_str( $h['day'] ) . ' ' . smc_plain_str( $h['time'] ) );
	}
	echo implode( ' &nbsp;·&nbsp; ', $parts ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above.
	?></span></p>
	<?php if ( $editing ) : ?>
		<p class="holiday-dialog__note">Add holidays, half days and changed hours here. Each one shows in the strip under the menu 7 days before it starts and disappears once it's over. Past entries are hidden from visitors.</p>
	<?php endif; ?>
	<ul class="holiday-list" data-add-label="Add holiday, half day or changed hours" data-add-top<?php smc_el( 'holidays.items' ); ?>>
		<?php
		foreach ( $holidays as $h ) :
			$hours     = trim( smc_plain_str( $h['hours'] ) );
			$confirmed = '1' === $h['confirmed'];
			/* the coloured label: Closed / Half day: … / Open … */
			if ( '' === $hours || 0 === strcasecmp( $hours, 'closed' ) ) {
				$hours_class = 'is-closed';
				$hours_label = 'Closed';
			} elseif ( preg_match( '/^half\b/i', $hours ) ) {
				$hours_class = 'is-half';
				$hours_label = $hours;
			} else {
				$hours_class = 'is-reduced';
				$hours_label = ( ctype_digit( substr( $hours, 0, 1 ) ) ? 'Open ' : '' ) . $hours;
			}
			?>
			<li class="hol<?php echo $confirmed ? '' : ' is-unconfirmed'; ?><?php echo '' === $h['end'] ? ' no-end' : ''; ?>" data-holiday data-start="<?php echo esc_attr( $h['start'] ); ?>" data-end="<?php echo esc_attr( $h['end'] ); ?>" data-hours-text="<?php echo esc_attr( $hours ); ?>" data-name="<?php echo esc_attr( smc_plain_str( $h['name'] ) ); ?>" data-confirmed="<?php echo $confirmed ? '1' : ''; ?>"<?php smc_item(); ?>>
				<?php if ( $editing ) : ?>
					<span hidden data-field-flag="confirmed" data-flag="<?php echo $confirmed ? '1' : ''; ?>" data-flag-label="Confirmed"></span>
				<?php endif; ?>
				<span class="hol-when">
					<span class="hol-date"<?php smc_fdate( 'start', $h['start'] ); ?>><?php echo esc_html( smc_fmt_date( $h['start'] ) ); ?></span>
					<?php if ( '' !== $h['end'] || $editing ) : ?>
						<span class="hol-to">to</span>
						<span class="hol-date hol-date--end"<?php smc_fdate( 'end', $h['end'] ); ?>><?php echo esc_html( smc_fmt_date( $h['end'] ) ); ?></span>
					<?php endif; ?>
				</span>
				<span class="hol-name"<?php smc_f( 'name' ); ?>><?php echo smc_kses( $h['name'] ); // phpcs:ignore ?></span>
				<span class="hol-hours <?php echo esc_attr( $hours_class ); ?>"<?php if ( $editing ) : ?> data-field-hours="hours" data-val="<?php echo esc_attr( $hours ); ?>"<?php endif; ?>><?php echo esc_html( $hours_label ); ?></span>
			</li>
		<?php endforeach; ?>
	</ul>
</dialog>
