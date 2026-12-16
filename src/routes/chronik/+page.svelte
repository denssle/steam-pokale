<script lang="ts">
	import { TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
	const SPALTEN = ['start', 'runden', 'anmeldungen', 'beitritte'] as const;
</script>

<svelte:head><title>{t.chronik.titel} – {t.seite}</title></svelte:head>

<header class="band">
	<h1>{t.chronik.titel}</h1>
	<p>{t.chronik.vorspann}</p>
</header>

<main class="band papier">
	{#if data.seit}
		<table>
			<thead>
				<tr>
					<th scope="col">{t.chronik.tag}</th>
					{#each SPALTEN as s (s)}<th scope="col">{t.chronik.spalten[s]}</th>{/each}
				</tr>
			</thead>
			<tbody>
				<tr class="summe">
					<th scope="row">{t.chronik.seit(t.f.tag(data.seit))}</th>
					{#each SPALTEN as s (s)}<td>{t.f.zahl(data.summe[s])}</td>{/each}
				</tr>
				{#each data.tage as tag (tag.tag)}
					<tr>
						<th scope="row">{t.f.tag(tag.tag)}</th>
						{#each SPALTEN as s (s)}<td>{t.f.zahl(tag[s])}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<p>{t.chronik.leer}</p>
	{/if}
	<form method="POST">
		<p>{data.ausgenommen ? t.chronik.ausgenommen : t.chronik.erklaerung}</p>
		<button name="mitzaehlen" value={data.ausgenommen ? 'ja' : 'nein'}>
			{data.ausgenommen ? t.chronik.wiederMit : t.chronik.ohneMich}
		</button>
	</form>
</main>

<style>
	header p {
		margin-top: 14px;
		font-size: 1.12rem;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: 10px 0 10px 10px;
		border-bottom: 1px solid var(--linie);
		text-align: right;
	}
	th:first-child {
		padding-left: 0;
		text-align: left;
		font-weight: 400;
	}
	thead th {
		font-size: 0.88rem;
		color: var(--leise);
		vertical-align: bottom;
	}
	.summe th,
	.summe td {
		font-weight: 700;
	}
	form {
		margin-top: 36px;
	}
	form p {
		max-width: 70ch;
		margin-bottom: 14px;
	}
	@media (max-width: 480px) {
		thead th {
			font-size: 0.75rem;
			hyphens: auto;
		}
	}
</style>
