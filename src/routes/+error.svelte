<script lang="ts">
	import { page } from '$app/state';
	import { istSprache, TEXTE } from '#lib/texte/index.js';

	const t = $derived(TEXTE[istSprache(page.data.sprache) ? page.data.sprache : 'de']);
	const text = $derived(
		page.status === 410
			? t.fehlerseite.einladungWeg
			: page.status === 429
				? t.fehlerseite.zuViele
				: page.status === 404
					? t.fehlerseite.weg
					: t.fehlerseite.kaputt
	);
</script>

<svelte:head><title>{text.titel} – {t.seite}</title></svelte:head>

<main class="band">
	<h1>{text.titel}</h1>
	<p>{text.erklaerung}</p>
	<p><a class="knopf" href="/">{t.fehlerseite.zurueck}</a></p>
</main>

<style>
	p {
		margin-top: 18px;
	}
</style>
