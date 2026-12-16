<script lang="ts">
	import { untrack } from 'svelte';
	import Wimpel from '#lib/Wimpel.svelte';
	import { anzahl, dauer, zahl } from '#lib/format.js';
	import { FARBEN, HOECHSTENS } from '#lib/runde.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const PLAETZE = HOECHSTENS - 1;
	let gewaehlt = $state(untrack(() => data.offen.slice(0, PLAETZE).map((f) => f.steamid)));
	let kopiert = $state(false);
	const zuViele = $derived(gewaehlt.length > PLAETZE);

	async function kopiere() {
		await navigator.clipboard.writeText(
			`Stell deinen Steam-Rückblick auf „Öffentlich“ (https://store.steampowered.com/replay, ganz unten), dann gibt es Pokale: ${location.origin}`
		);
		kopiert = true;
		setTimeout(() => (kopiert = false), 2500);
	}
</script>

<svelte:head><title>Wer tritt an? – Steam-Pokale</title></svelte:head>

<header class="band">
	<h1>Wer tritt an?</h1>
	<form method="POST" action="/abmelden"><button class="still">Abmelden</button></form>
</header>

{#if data.meins === 'privat'}
	<section class="band hinweis">
		<p>
			Dein eigener Rückblick ist noch unter Verschluss. Stell ihn unten auf
			<a href="https://store.steampowered.com/replay" rel="noreferrer">Steam Replay</a> auf „Öffentlich“
			und lade die Seite nach einer halben Minute neu.
		</p>
	</section>
{/if}

<main class="band papier">
	{#if data.liste === 'privat'}
		<h2>Steam verrät uns deine Freunde nicht</h2>
		<p>
			Deine Freundesliste ist nicht öffentlich. Du kannst das in den
			<a href="https://steamcommunity.com/my/edit/settings" rel="noreferrer">
				Privatsphäre-Einstellungen
			</a>
			ändern oder die Links <a href="/">von Hand einfügen</a>.
		</p>
	{:else if data.liste === 'fehler'}
		<h2>Steam antwortet gerade nicht</h2>
		<p>Lade die Seite gleich noch mal oder füge die Links <a href="/">von Hand ein</a>.</p>
	{:else}
		{#if data.offen.length}
			<form method="GET" action="/runde">
				<h2>{anzahl(data.offen.length, 'Freund hat', 'Freunde haben')} freigegeben</h2>
				<p>Du bist gesetzt. Dazu passen noch bis zu {PLAETZE} Leute.</p>
				<input type="hidden" name="p" value={data.ich} />
				<ul>
					{#each data.offen as f, i (f.steamid)}
						<li>
							<label>
								<input type="checkbox" name="p" value={f.steamid} bind:group={gewaehlt} />
								<Wimpel name={f.name} farbe={FARBEN[i % FARBEN.length]} />
								<span class="name">{f.name}</span>
								<span class="zeit">{dauer(f.sekunden)}</span>
							</label>
						</li>
					{/each}
				</ul>
				{#if zuViele}<p class="meldung" role="alert">
						Zu viele. Nimm {gewaehlt.length - PLAETZE} wieder raus.
					</p>{/if}
				<button disabled={zuViele || !gewaehlt.length}>Pokale verleihen</button>
			</form>
		{:else}
			<h2>Noch hat niemand freigegeben</h2>
			<p>Da hilft nur Gruppenzwang.</p>
		{/if}
		<aside>
			{#if data.zu}
				<p>
					{data.zu === 1
						? 'Ein Freund hält den Rückblick noch unter Verschluss oder hat keinen.'
						: `${zahl(data.zu)} Freunde halten den Rückblick noch unter Verschluss oder haben keinen.`}
					Frische Freigaben tauchen hier nach spätestens zehn Minuten auf.
				</p>
				<button type="button" onclick={kopiere}>
					{kopiert ? 'Kopiert' : 'Aufruf für den Gruppenchat kopieren'}
				</button>
			{/if}
			{#if data.fehler}
				<p>
					{anzahl(data.fehler, 'Rückblick ließ', 'Rückblicke ließen')} sich gerade nicht prüfen. Lade
					die Seite in einer Minute neu.
				</p>
			{/if}
			{#if data.ungeprueft}
				<p>
					Du hast sehr viele Freunde, {data.ungeprueft} davon haben wir nicht geprüft. Sie lassen sich
					in der Runde per Link dazuholen.
				</p>
			{/if}
		</aside>
	{/if}
</main>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		padding-inline: max(5vw, 16px, calc((100% - 1120px) / 2));
	}
	header > * {
		margin-inline: 0;
	}
	.still {
		background: none;
		color: inherit;
		border: 2px solid currentColor;
	}
	.hinweis {
		background: var(--rot);
		padding-block: 16px;
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 18px 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		column-gap: 36px;
	}
	label {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
		border-bottom: 1px solid var(--linie);
		cursor: pointer;
	}
	input[type='checkbox'] {
		width: 22px;
		height: 22px;
		flex: none;
		accent-color: var(--wand-hell);
	}
	.name {
		flex: 1;
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.zeit {
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.meldung {
		color: var(--rot);
		font-weight: 650;
		margin-bottom: 12px;
	}
	aside {
		margin-top: 36px;
		display: grid;
		gap: 12px;
		justify-items: start;
	}
</style>
