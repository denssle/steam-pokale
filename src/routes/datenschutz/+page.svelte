<script lang="ts">
	import { MAIL, NAME } from '#lib/kontakt.js';
	import Satz from '#lib/Satz.svelte';
	import { TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
</script>

<svelte:head><title>{t.datenschutz.titel} – {t.seite}</title></svelte:head>

<header class="band">
	<h1>{t.datenschutz.titel}</h1>
	<p>{t.datenschutz.vorspann}</p>
</header>

<main class="band papier">
	<section>
		<h2>{t.datenschutz.kontakt}</h2>
		<p>{NAME}<br /><a href="mailto:{MAIL}">{MAIL}</a></p>
		<p>{t.datenschutz.kontaktText}</p>
	</section>
	{#each t.datenschutz.abschnitte as abschnitt (abschnitt.titel)}
		<section>
			<h2>{abschnitt.titel}</h2>
			{#each abschnitt.absaetze as absatz (absatz)}
				<p><Satz text={absatz} href={abschnitt.href} /></p>
			{/each}
		</section>
	{/each}
</main>

<style>
	header p {
		margin-top: 14px;
		font-size: 1.12rem;
	}
	section + section {
		margin-top: 36px;
	}
	section p {
		max-width: 70ch;
		margin-top: 12px;
		overflow-wrap: anywhere;
	}
	section a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
