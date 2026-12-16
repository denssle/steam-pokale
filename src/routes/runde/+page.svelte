<script lang="ts">
	import Pokal from '#lib/Pokal.svelte';
	import Wimpel from '#lib/Wimpel.svelte';
	import { aufzaehlung, dauer, prozent, zahl } from '#lib/format.js';
	import { JAHR } from '#lib/runde.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let kopiert = $state(false);

	const wer = $derived(new Map(data.leute.map((p) => [p.steamid, p])));
	const leerAus = $derived(
		data.pokale.length
			? data.leute.filter(
					(p) => !data.pokale.some((o) => o.gewinner.some((g) => g.steamid === p.steamid))
				)
			: []
	);
	const MONATE = [
		'Januar',
		'Februar',
		'März',
		'April',
		'Mai',
		'Juni',
		'Juli',
		'August',
		'September',
		'Oktober',
		'November',
		'Dezember'
	];

	async function kopiere() {
		await navigator.clipboard.writeText(location.href);
		kopiert = true;
		setTimeout(() => (kopiert = false), 2500);
	}
</script>

<svelte:head><title>Pokalverleihung {data.jahr} – Steam-Pokale</title></svelte:head>

<header class="band">
	<h1>Pokalverleihung {data.jahr}</h1>
	<p class="unter">
		{#if data.demo}
			Demo-Runde: Schorsch, Biggi und Kalle sind erfunden. <a href="/">Eigene Runde starten</a>
		{:else if data.leute.length}
			Angetreten: {aufzaehlung(data.leute.map((p) => p.name))}.
		{:else}
			Noch ist niemand angetreten.
		{/if}
	</p>
	{#if !data.demo}
		<button type="button" onclick={kopiere}>
			{kopiert ? 'Link kopiert' : 'Link zur Runde kopieren'}
		</button>
	{/if}
</header>

{#if data.fehlende.length}
	<section class="band fehlt">
		<ul>
			{#each data.fehlende as f (f.steamid)}
				<li>
					{#if f.status === 'privat'}
						<strong>{f.name}</strong> hält den Rückblick unter Verschluss. Unten auf
						<a href="https://store.steampowered.com/replay" rel="noreferrer">Steam Replay</a> auf „Öffentlich“
						stellen, kurz warten, neu laden.
					{:else}
						<strong>{f.name}</strong>: Steam hat gerade keinen Rückblick geliefert. Lade die Seite
						gleich noch mal.
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.leute.length}
	<section class="band papier">
		<h2>Tabelle</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr>
						<th>Platz</th><th>Name</th><th class="z">Zeit</th><th class="z">Spiele</th>
						<th class="z">Serie</th><th class="z">Erfolge</th><th class="breit">Lieblingsspiel</th>
					</tr>
				</thead>
				<tbody>
					{#each data.leute as p, i (p.steamid)}
						<tr>
							<td class="platz">{i + 1}.</td>
							<td class="name"><Wimpel name={p.name} farbe={p.farbe} /> {p.name}</td>
							<td class="z">{dauer(p.sekunden)}</td>
							<td class="z">{zahl(p.spiele)}</td>
							<td class="z">{zahl(p.serie)} T.</td>
							<td class="z">{zahl(p.erfolge)}</td>
							<td class="breit">{p.liebling ?? '–'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
{/if}

{#if data.pokale.length}
	<section class="band">
		<h2>Die Pokale</h2>
		<ul class="pokale">
			{#each data.pokale as p, i (p.id)}
				<li>
					<div class="bild"><Pokal form={i} /></div>
					<div>
						<h3>{p.titel}</h3>
						<p class="wofuer">{p.wofuer}</p>
						{#each p.gewinner as g (g.steamid)}
							{@const person = wer.get(g.steamid)!}
							<p class="sieger"><Wimpel name={person.name} farbe={person.farbe} /> {person.name}</p>
							<p>{g.begruendung}</p>
						{/each}
					</div>
				</li>
			{/each}
		</ul>
		{#if leerAus.length}
			<p class="trost">
				Trostpreis: Für {aufzaehlung(leerAus.map((p) => p.name))} gibt es eine Bockwurst. Dabei sein ist
				alles.
			</p>
		{/if}
	</section>
{:else if data.leute.length === 1}
	<section class="band">
		<h2>Allein gewinnt man keine Pokale</h2>
		<p>Hol unten noch jemanden dazu, dann wird verliehen.</p>
	</section>
{/if}

{#if data.seelenverwandt}
	{@const paarungen = [
		{ titel: 'Seelenverwandt', paar: data.seelenverwandt },
		...(data.kulturschock ? [{ titel: 'Kulturschock', paar: data.kulturschock }] : [])
	]}
	<section class="band paare">
		<div class="spalten">
			{#each paarungen as { titel, paar } (titel)}
				{@const a = wer.get(paar.a)!}
				{@const b = wer.get(paar.b)!}
				<div>
					<h2>{data.kulturschock ? titel : 'Geschmackstest'}</h2>
					<p class="duo">
						<Wimpel name={a.name} farbe={a.farbe} gross />
						<Wimpel name={b.name} farbe={b.farbe} gross />
						<strong>{prozent(paar.aehnlichkeit)}</strong>
					</p>
					<p>So ähnlich ist der Genre-Geschmack von {a.name} und {b.name}.</p>
				</div>
			{/each}
		</div>
	</section>
{/if}

{#if data.leute.length > 1}
	<section class="band papier">
		<h2>Das habt ihr gemeinsam</h2>
		{#if data.gemeinsam.length}
			<ul class="gemeinsam">
				{#each data.gemeinsam as g (g.appid)}
					<li>
						<h3>{g.name}</h3>
						<p>
							{#each g.spieler as s (s.steamid)}
								{@const person = wer.get(s.steamid)!}
								<span class="anteil">
									<Wimpel name={person.name} farbe={person.farbe} />
									{person.name}: {dauer(s.sekunden)}
								</span>
							{/each}
						</p>
						<p class="leise">
							{#if g.monate.length}
								Im selben Monat gespielt: {aufzaehlung(g.monate.map((m) => MONATE[m]))}.
							{:else}
								Nie im selben Monat gespielt. Schön aneinander vorbei.
							{/if}
						</p>
					</li>
				{/each}
			</ul>
		{:else}
			<p>Kein einziges Spiel. Worüber redet ihr eigentlich?</p>
		{/if}
	</section>
{/if}

{#if !data.demo}
	<section class="band">
		<form method="POST" action="/">
			<h2><label for="wer">Noch jemanden dazuholen</label></h2>
			{#each data.ids as id (id)}<input type="hidden" name="wer" value={id} />{/each}
			<div class="zeile">
				<input
					id="wer"
					name="wer"
					required
					placeholder="https://s.team/y{JAHR % 100}/…"
					autocapitalize="off"
				/>
				<button>Dazuholen</button>
			</div>
		</form>
	</section>
{/if}

<style>
	.unter {
		margin-block: 12px 18px;
		font-size: 1.1rem;
	}
	ul {
		list-style: none;
		padding: 0;
		margin-block: 0;
	}
	.fehlt {
		background: var(--rot);
		color: #fff;
		padding-block: 16px;
	}
	.scroll {
		overflow-x: auto;
		margin-top: 16px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	th {
		text-align: left;
		font-size: 0.88rem;
		color: var(--leise);
	}
	th,
	td {
		padding: 10px 14px 10px 0;
		border-bottom: 1px solid var(--linie);
	}
	.z {
		text-align: right;
		white-space: nowrap;
	}
	.breit {
		padding-left: 14px;
	}
	.platz {
		font-family: var(--titel);
	}
	.name {
		font-weight: 700;
	}
	@media (max-width: 600px) {
		.breit,
		th:nth-child(5),
		td:nth-child(5),
		th:nth-child(6),
		td:nth-child(6) {
			display: none;
		}
		.name {
			overflow-wrap: anywhere;
		}
		th:last-child,
		td:nth-child(4) {
			padding-right: 0;
		}
	}
	.pokale {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
		gap: 34px 40px;
		margin-top: 28px;
	}
	.pokale li {
		display: grid;
		grid-template-columns: 78px minmax(0, 1fr);
		gap: 18px;
		align-items: start;
		border-bottom: 8px solid var(--holz);
		padding-bottom: 18px;
	}
	h3 {
		font-size: 1.3rem;
	}
	.wofuer {
		color: #c3d6ca;
		font-size: 0.92rem;
	}
	.sieger {
		margin-top: 10px;
		font-size: 1.15rem;
		font-weight: 750;
		color: var(--messing);
		overflow-wrap: anywhere;
	}
	.trost {
		margin-top: 28px;
		font-size: 1.1rem;
	}
	.paare {
		background: var(--messing);
		color: var(--tinte);
	}
	.spalten {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: 36px;
	}
	.duo {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-block: 14px 8px;
	}
	.duo strong {
		font: 2.6rem/1 var(--titel);
		margin-left: 10px;
	}
	.gemeinsam li {
		padding-block: 16px;
		border-bottom: 1px solid var(--linie);
	}
	.anteil {
		display: inline-block;
		margin: 8px 20px 0 0;
	}
	.leise {
		color: var(--leise);
		margin-top: 6px;
	}
	form {
		display: grid;
		gap: 14px;
	}
	.zeile {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.zeile input {
		flex: 1 1 260px;
	}
</style>
