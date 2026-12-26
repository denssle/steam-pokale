<script lang="ts">
	import '@fontsource/alfa-slab-one/400.css';
	import '@fontsource-variable/archivo';
	import '../app.css';
	import Satz from '#lib/Satz.svelte';
	import { leseJahr } from '#lib/runde.js';
	import { onMount } from 'svelte';
	import { spitznamen } from '#lib/spitznamen.svelte.js';
	import { page } from '$app/state';
	import { TEXTE } from '#lib/texte/index.js';

	let { children, data } = $props();
	const t = $derived(TEXTE[data.sprache]);
	onMount(() => spitznamen.lade());
	// Start- und Freundesseite haben ihre eigenen Knöpfe, überall sonst steht er oben.
	const eigenerKnopf = $derived(!page.error && ['/', '/freunde'].includes(page.url.pathname));
	const v = $derived(TEXTE[data.vorschau]);
	const jahr = $derived(leseJahr(page.url.searchParams));
	const vorschauTitel = $derived(
		typeof page.data.einladungsname === 'string'
			? page.data.einladungsname
			: page.url.pathname === '/runde'
				? v.runde.titel(jahr)
				: v.seite
	);
</script>

<svelte:head>
	<meta name="description" content={v.start.beschreibung(jahr)} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={v.seite} />
	<meta property="og:title" content={vorschauTitel} />
	<meta property="og:description" content={v.start.beschreibung(jahr)} />
	<meta property="og:image" content="{page.url.origin}/vorschau-{data.vorschau}.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={v.start.bild} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta property="og:locale" content={data.vorschau === 'de' ? 'de_DE' : 'en_GB'} />
</svelte:head>

{#if data.login && !eigenerKnopf}
	<nav class="band" aria-label={t.anmeldung}>
		<a href="/">{t.seite}</a>
		{#if data.angemeldet}
			<a class="knopf" href={page.url.searchParams.has('j') ? `/freunde?j=${jahr}` : '/freunde'}>
				{t.zuDenFreunden}
			</a>
		{:else}
			<a class="knopf" href="/login" data-sveltekit-reload>{t.anmelden}</a>
		{/if}
	</nav>
{/if}

{@render children()}

<footer class="band">
	<p>{t.fuss}</p>
	<p class="links">
		<a class="rechtliches" href="/datenschutz">{t.datenschutzLink}</a>
		<a class="rechtliches" href="/chronik">{t.chronik.titel}</a>
	</p>
	<p><Satz text={t.quellcode} href="https://github.com/denssle/steam-pokale" /></p>
	<form method="POST" action="/sprache">
		<input type="hidden" name="zurueck" value={page.url.pathname + page.url.search} />
		{#if data.sprache === 'de'}
			<button name="sprache" value="en" lang="en">Switch to English</button>
		{:else}
			<button name="sprache" value="de" lang="de">Auf Deutsch umschalten</button>
		{/if}
	</form>
</footer>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 10px 18px;
		padding-block: 14px 0;
		padding-inline: max(5vw, 16px, calc((100% - 1120px) / 2));
	}
	nav > * {
		margin-inline: 0;
	}
	nav > a:first-child {
		display: inline-flex;
		align-items: center;
		min-height: 46px;
		font-family: var(--titel);
	}
	footer {
		font-size: 0.88rem;
		color: #c3d6ca;
	}
	footer p {
		max-width: 70ch;
	}
	footer p + p {
		margin-top: 10px;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		column-gap: 24px;
	}
	.rechtliches {
		padding-block: 15px;
	}
	footer form {
		margin-top: 16px;
	}
	footer button {
		color: inherit;
		background: none;
		border: 2px solid currentColor;
	}
	footer > * {
		margin-left: max(0px, calc((100% - 1120px) / 2));
	}
</style>
