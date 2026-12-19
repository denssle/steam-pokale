<script lang="ts">
	import Name from '#lib/Name.svelte';
	import Pokal from '#lib/Pokal.svelte';
	import Wimpel from '#lib/Wimpel.svelte';
	import Satz from '#lib/Satz.svelte';
	import { spitznamen } from '#lib/spitznamen.svelte.js';
	import { teilbar, TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
	const nenne = (p: { steamid: string; name: string }) => spitznamen.von(p.steamid) ?? p.name;
	let kopiert = $state(false);

	const wer = $derived(new Map(data.leute.map((p) => [p.steamid, p])));
	const leerAus = $derived(
		data.pokale.length
			? data.leute.filter(
					(p) => !data.pokale.some((o) => o.gewinner.some((g) => g.steamid === p.steamid))
				)
			: []
	);
	async function kopiere() {
		await navigator.clipboard.writeText(teilbar(location.href, data.sprache));
		kopiert = true;
		setTimeout(() => (kopiert = false), 2500);
	}
</script>

<svelte:head><title>{t.runde.titel(data.jahr)} – {t.seite}</title></svelte:head>

<header class="band">
	<h1>{t.runde.titel(data.jahr)}</h1>
	<nav class="jahre" aria-label={t.runde.jahre}>
		{#each data.jahre as j (j.jahr)}
			<a href={j.href} aria-current={j.jahr === data.jahr ? 'page' : undefined}>{j.jahr}</a>
		{/each}
	</nav>
	<p class="unter">
		{#if data.leute.length}
			{t.runde.angetreten(data.leute.map(nenne))}
		{:else}
			{t.runde.niemand}
		{/if}
	</p>
	{#if data.neuDabei}<p class="neu" role="status">{t.runde.neuDabei}</p>{/if}
	<div class="knoepfe">
		{#if data.beitreten}
			<a class="knopf" href={data.beitreten} data-sveltekit-reload>{t.runde.mitmachen}</a>
		{/if}
		<button type="button" class:still={data.beitreten} onclick={kopiere}>
			{kopiert ? t.runde.kopiert : t.runde.kopieren}
		</button>
	</div>
	{#if data.beitreten}
		<p class="dazu">{data.angemeldet ? t.runde.mitmachenAngemeldet : t.runde.mitmachenHinweis}</p>
	{:else if data.voll}
		<p class="dazu">{t.runde.voll}</p>
	{/if}
</header>

<main>
	<p class="nur-vorgelesen" role="status">{kopiert ? t.runde.kopiert : ''}</p>
	{#if data.fehlende.length}
		<section class="band fehlt">
			<ul>
				{#each data.fehlende as f (f.steamid)}
					<li>
						{#if f.status === 'privat'}
							<strong><Name steamid={f.steamid} name={f.name} /></strong><Satz
								text={t.runde.privat}
								href="https://store.steampowered.com/replay"
							/>
						{:else}
							<strong><Name steamid={f.steamid} name={f.name} /></strong>{t.runde.fehler}
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if data.leute.length}
		<section class="band papier">
			<h2>{t.runde.tabelle}</h2>
			<div class="scroll">
				<table>
					<thead>
						<tr>
							<th>{t.runde.platz}</th><th>{t.runde.name}</th><th class="z">{t.runde.zeit}</th><th
								class="z"
							>
								{t.runde.spiele}
							</th>
							<th class="z">{t.runde.serie}</th><th class="z">{t.runde.erfolge}</th><th
								class="breit"
							>
								{t.runde.liebling}
							</th>
						</tr>
					</thead>
					<tbody>
						{#each data.leute as p, i (p.steamid)}
							<tr>
								<td class="platz">{t.runde.rang(i + 1)}</td>
								<td class="name">
									<span class="wer">
										<Wimpel name={nenne(p)} farbe={p.farbe} bild={p.bild} /><span>
											<Name steamid={p.steamid} name={p.name} />
										</span>
									</span>
								</td>
								<td class="z">{t.f.dauer(p.sekunden)}</td>
								<td class="z">{t.f.zahl(p.spiele)}</td>
								<td class="z">{t.runde.tage(p.serie)}</td>
								<td class="z">{t.f.zahl(p.erfolge)}</td>
								<td class="breit">
									{#if p.liebling}{p.liebling.name}
										<small>
											{t.runde.lieblingszeit(p.liebling.sekunden, p.liebling.anteil)}
										</small>{:else}–{/if}
								</td>
							</tr>
							<!-- Auf schmalen Bildschirmen statt der letzten drei Spalten -->
							<tr class="mehr">
								<td></td><td colspan="3">
									{t.runde.mehr(
										p.serie,
										p.erfolge,
										p.liebling &&
											`${p.liebling.name} (${t.runde.lieblingszeit(p.liebling.sekunden, p.liebling.anteil)})`
									)}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/if}

	{#if data.pokale.length}
		<section class="band">
			<h2>{t.runde.pokale}</h2>
			<ul class="pokale">
				{#each data.pokale as p, i (p.id)}
					<li>
						<div class="bild"><Pokal form={i} /></div>
						<div>
							<h3>{p.titel}</h3>
							<p class="wofuer">{p.wofuer}</p>
							{#each p.gewinner as g (g.steamid)}
								{@const person = wer.get(g.steamid)!}
								<p class="sieger">
									<span class="wer">
										<Wimpel name={nenne(person)} farbe={person.farbe} bild={person.bild} /><span>
											<Name steamid={person.steamid} name={person.name} />
										</span>
									</span>
								</p>
								<p>{g.begruendung}</p>
							{/each}
						</div>
					</li>
				{/each}
			</ul>
			{#if leerAus.length}
				<p class="trost">
					{t.runde.trost(leerAus.map(nenne))}
				</p>
			{/if}
		</section>
	{:else if data.leute.length === 1}
		<section class="band">
			<h2>{t.runde.allein}</h2>
			<p>{t.runde.alleinText}</p>
		</section>
	{/if}

	{#if data.seelenverwandt}
		{@const paarungen = [
			{ titel: t.runde.seelenverwandt, paar: data.seelenverwandt },
			...(data.kulturschock ? [{ titel: t.runde.kulturschock, paar: data.kulturschock }] : [])
		]}
		<section class="band paare">
			<div class="spalten">
				{#each paarungen as { titel, paar } (titel)}
					{@const a = wer.get(paar.a)!}
					{@const b = wer.get(paar.b)!}
					<div>
						<h2>{data.kulturschock ? titel : t.runde.geschmackstest}</h2>
						<p class="duo">
							<Wimpel name={nenne(a)} farbe={a.farbe} bild={a.bild} gross />
							<Wimpel name={nenne(b)} farbe={b.farbe} bild={b.bild} gross />
							<strong>{t.f.prozent(paar.aehnlichkeit)}</strong>
						</p>
						<p>{t.runde.aehnlich(nenne(a), nenne(b))}</p>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	{#if data.leute.length > 1}
		<section class="band papier">
			<h2>{t.runde.gemeinsam}</h2>
			{#if data.gemeinsam.length}
				<ul class="gemeinsam">
					{#each data.gemeinsam as g (g.appid)}
						<li>
							<h3>{g.name}</h3>
							<p>
								{#each g.spieler as s (s.steamid)}
									{@const person = wer.get(s.steamid)!}
									<span class="anteil">
										<span class="wer">
											<Wimpel name={nenne(person)} farbe={person.farbe} bild={person.bild} /><span>
												<Name steamid={person.steamid} name={person.name} /><span>
													: {t.f.dauer(s.sekunden)}
												</span>
											</span>
										</span>
									</span>
								{/each}
							</p>
							<p class="leise">
								{#if g.monate.length}
									{t.runde.selberMonat(g.monate.map(t.f.monat))}
								{:else}
									{t.runde.nieGleichzeitig}
								{/if}
							</p>
						</li>
					{/each}
				</ul>
			{:else}
				<p>{t.runde.nichtsGemeinsam}</p>
			{/if}
		</section>
	{/if}
</main>

<style>
	.jahre {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
		/* Die Zahlen bündig unter der Überschrift, die Klickfläche ragt nach links. */
		margin: 6px 0 14px -10px;
	}
	.jahre a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 10px;
		color: inherit;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.jahre a[aria-current='page'] {
		color: var(--messing);
		text-decoration: none;
		box-shadow: inset 0 -3px var(--messing);
	}
	.knoepfe {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.still {
		background: none;
		color: inherit;
		border: 2px solid currentColor;
	}
	.dazu {
		margin-top: 12px;
		color: #c3d6ca;
	}
	.neu {
		margin-bottom: 18px;
		font-weight: 700;
		color: var(--messing);
	}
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
	.breit small {
		display: block;
		font-size: 0.88rem;
		color: var(--leise);
	}
	.platz {
		font-family: var(--titel);
	}
	.name {
		font-weight: 700;
	}
	.mehr {
		display: none;
	}
	@media (max-width: 600px) {
		.mehr {
			display: table-row;
		}
		.mehr td {
			padding: 0 0 12px;
			font-size: 0.88rem;
			color: var(--leise);
		}
		tbody tr:not(.mehr) td {
			border-bottom: 0;
			padding-bottom: 4px;
		}
		.breit,
		th:nth-child(5),
		td:nth-child(5),
		th:nth-child(6),
		td:nth-child(6) {
			display: none;
		}
		.name {
			width: 100%;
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
</style>
