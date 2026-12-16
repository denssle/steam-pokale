<script lang="ts">
	import Pokal from '#lib/Pokal.svelte';
	import Satz from '#lib/Satz.svelte';
	import { JAHR } from '#lib/runde.js';
	import { TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
	const REGAL = ['vollzeit', 'sitzfleisch', 'probiert', 'monogam', 'drehtuer'] as const;
</script>

<svelte:head>
	<title>{t.seite}</title>
	<meta name="description" content={t.start.beschreibung(JAHR)} />
</svelte:head>

<header class="band">
	<h1>{t.start.titel}</h1>
	<p class="vorspann">{t.start.vorspann(JAHR)}</p>
	{#if data.fehlgeschlagen}
		<p class="patzer" role="alert">{t.start.patzer}</p>
	{/if}
	{#if data.login}
		<p class="anmelden">
			{#if data.angemeldet}
				<a class="knopf" href="/freunde">{t.zuDenFreunden}</a>
			{:else}
				<a class="knopf" href="/login" data-sveltekit-reload>{t.anmelden}</a>
				<span>{t.start.anmeldeHinweis}</span>
			{/if}
		</p>
	{:else}
		<p class="patzer">{t.start.ohneLogin}</p>
	{/if}
	<div class="regal" aria-hidden="true">
		{#each REGAL as id, i (id)}
			<div><Pokal form={i} /><span>{t.pokale[id].titel}</span></div>
		{/each}
	</div>
</header>

<main class="band papier">
	<section>
		<h2>{t.start.freigeben}</h2>
		<ol>
			{#each t.start.schritte as schritt (schritt)}
				<li><Satz text={schritt} href="https://store.steampowered.com/replay" /></li>
			{/each}
		</ol>
		<p>{t.start.raus}</p>
	</section>
</main>

<style>
	header {
		padding-bottom: 0;
	}
	.vorspann {
		margin-top: 14px;
		font-size: 1.12rem;
	}
	.anmelden {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 18px;
		margin-top: 22px;
	}
	.patzer {
		margin-top: 18px;
		color: var(--messing);
		font-weight: 700;
	}
	.regal {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 3vw;
		margin-top: clamp(28px, 5vw, 52px);
		padding: 0 3%;
		border-bottom: 0;
		text-align: center;
		font-weight: 650;
	}
	.regal div {
		display: grid;
		justify-items: center;
	}
	.regal :global(svg) {
		max-width: 130px;
	}
	.regal span {
		position: relative;
		width: calc(100% + 3vw + 2px);
		background: var(--holz);
		border-top: 6px solid #9a5c34;
		padding: 9px 6px 12px;
	}
	ol {
		margin-block: 18px;
		padding-left: 1.3em;
	}
	li {
		margin-bottom: 8px;
	}
	@media (max-width: 720px) {
		.regal {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			font-size: 0.85rem;
		}
		.regal div:nth-child(n + 4) {
			display: none;
		}
	}
</style>
