<?php
/**
 * Any other page or post: the site's header and footer around the normal WordPress content.
 */
get_header();
?>
<main id="content">
	<section class="hero hero--page hero--plain on-dark">
		<div class="wrap">
			<h1><?php echo is_singular() ? esc_html( get_the_title() ) : esc_html( wp_get_document_title() ); ?></h1>
		</div>
		<svg class="curve" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 110V60C240 10 480 0 720 30s480 70 720 20v60Z"/></svg>
	</section>
	<section class="section on-light">
		<div class="wrap prose">
			<?php
			if ( have_posts() ) {
				while ( have_posts() ) {
					the_post();
					if ( ! is_singular() ) {
						echo '<h2><a href="' . esc_url( get_permalink() ) . '">' . esc_html( get_the_title() ) . '</a></h2>';
						the_excerpt();
					} else {
						the_content();
					}
				}
			}
			?>
		</div>
	</section>
<?php
get_footer();
