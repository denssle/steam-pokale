<script lang="ts">
	import Runde from '#lib/Runde.svelte';
	import { rundenAdresse, rundenSuche } from '#lib/runde.js';
	import { TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
</script>

<Runde {data} adresse={(j) => rundenAdresse(data.ids, j)}>
	{#snippet kopf({ kopiere, kopiert })}
		{#if data.neuDabei}<p class="neu" role="status">{t.runde.neuDabei}</p>{/if}
		<div class="knoepfe">
			{#if data.beitreten}
				<a class="knopf" href={data.beitreten} data-sveltekit-reload>{t.runde.mitmachen}</a>
			{/if}
			<button type="button" class:still={data.beitreten} onclick={kopiere}>
				{kopiert ? t.runde.kopiert : t.runde.kopieren}
			</button>
			{#if data.einladen}
				<form method="POST" action="/einladung?{rundenSuche(data.ids, data.jahr)}">
					<button class="still">{t.einladung.anlegen}</button>
				</form>
			{/if}
		</div>
		{#if data.beitreten}
			<p class="dazu">{data.angemeldet ? t.runde.mitmachenAngemeldet : t.runde.mitmachenHinweis}</p>
		{:else if data.voll}
			<p class="dazu">{t.runde.voll}</p>
		{/if}
		{#if data.einladen}<p class="dazu">{t.einladung.anlegenHinweis}</p>{/if}
	{/snippet}
</Runde>
