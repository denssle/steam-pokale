<script lang="ts">
	import Wimpel from '#lib/Wimpel.svelte';
	import Name from '#lib/Name.svelte';
	import Satz from '#lib/Satz.svelte';
	import Jahreswahl from '#lib/Jahreswahl.svelte';
	import { FARBEN, HOECHSTENS } from '#lib/runde.js';
	import { HOECHSTLAENGE, spitznamen } from '#lib/spitznamen.svelte.js';
	import { teilbar, TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
	const PLAETZE = HOECHSTENS - 1;
	// Bei jedem Jahreswechsel frisch vorbelegt, dazwischen entscheidet das Ankreuzen.
	let gewaehlt = $derived(data.offen.slice(0, PLAETZE).map((f) => f.steamid));
	/** Wofür der Aufruf gerade kopiert wurde: 'alle' oder eine SteamID */
	let kopiert = $state<string | null>(null);
	/** Wessen Spitzname gerade bearbeitet wird */
	let offen = $state<string | null>(null);
	const zuViele = $derived(gewaehlt.length > PLAETZE);

	async function kopiere(fuer: string) {
		await navigator.clipboard.writeText(t.freunde.aufruf(teilbar(location.origin, data.sprache)));
		kopiert = fuer;
		setTimeout(() => (kopiert = null), 2500);
	}
</script>

<svelte:head><title>{t.freunde.titel} – {t.seite}</title></svelte:head>

<header class="band">
	<h1>{t.freunde.titel}</h1>
	<Jahreswahl jahr={data.jahr} adresse={(j) => `/freunde?j=${j}`} label={t.runde.jahre} />
	<form method="POST" action="/abmelden"><button class="still">{t.abmelden}</button></form>
</header>

{#if data.meins === 'privat'}
	<section class="band hinweis">
		<p><Satz text={t.freunde.selbstZu} href="https://store.steampowered.com/replay" /></p>
	</section>
{/if}

<main class="band papier">
	<p class="nur-vorgelesen" role="status">{kopiert ? t.freunde.kopiert : ''}</p>
	{#if data.einladungen.length}
		<section class="einladungen" aria-labelledby="einladungen">
			<h2 id="einladungen">{t.einladung.meine(data.einladungen.length)}</h2>
			<ul>
				{#each data.einladungen as e (e.kennung)}
					<li>
						<a href="/einladung/{e.kennung}">
							<strong>{e.name ?? t.runde.titel(e.jahr)}</strong>
							<span>
								{t.runde.angetreten(e.leute.map((p) => spitznamen.von(p.steamid) ?? p.name))}
							</span>
							<small>
								{e.name ? `${e.jahr} · ` : ''}{e.eigen
									? `${t.einladung.vonDir} · `
									: ''}{t.einladung.gilt(t.f.tag(e.bis))}
							</small>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	{#if data.liste === 'privat'}
		<h2>{t.freunde.listePrivat}</h2>
		<p>
			<Satz text={t.freunde.listePrivatText} href="https://steamcommunity.com/my/edit/settings" />
		</p>
	{:else if data.liste === 'fehler'}
		<h2>{t.freunde.listeFehler}</h2>
		<p>{t.freunde.listeFehlerText}</p>
	{:else}
		{#if data.offen.length}
			<form method="GET" action="/runde">
				<h2>{t.freunde.offen(data.offen.length)}</h2>
				<p>{t.freunde.gesetzt(PLAETZE)}</p>
				<input type="hidden" name="p" value={data.ich} />
				<ul>
					{#each data.offen as f, i (f.steamid)}
						<li>
							<label>
								<input type="checkbox" name="p" value={f.steamid} bind:group={gewaehlt} />
								<Wimpel
									name={spitznamen.von(f.steamid) ?? f.name}
									farbe={FARBEN[i % FARBEN.length]}
									bild={f.bild}
								/>
								<span class="name"><Name steamid={f.steamid} name={f.name} /></span>
								<span class="zeit">{t.f.dauer(f.sekunden)}</span>
							</label>
							<button
								type="button"
								class="stift"
								aria-label={t.freunde.spitznameFuer(f.name)}
								title={t.freunde.spitzname}
								aria-expanded={offen === f.steamid}
								onclick={() => (offen = offen === f.steamid ? null : f.steamid)}
							>
								<svg viewBox="0 0 20 20" aria-hidden="true">
									<path d="m3 17 1-4L14 3l3 3L7 16z" />
								</svg>
							</button>
							{#if offen === f.steamid}
								<!-- Ohne name-Attribut: So schickt das Formular den Spitznamen nicht mit. -->
								<input
									class="spitzname"
									type="text"
									maxlength={HOECHSTLAENGE}
									autocomplete="off"
									aria-label={t.freunde.spitznameFuer(f.name)}
									placeholder={t.freunde.spitzname}
									value={spitznamen.von(f.steamid) ?? ''}
									oninput={(e) => spitznamen.setze(f.steamid, e.currentTarget.value)}
									onkeydown={(e) => {
										if (e.key !== 'Enter' && e.key !== 'Escape') return;
										e.preventDefault();
										offen = null;
									}}
									{@attach (feld) => feld.focus()}
								/>
							{/if}
						</li>
					{/each}
				</ul>
				<p class="leise">{t.freunde.spitznamenHinweis}</p>
				{#if zuViele}<p class="meldung" role="alert">
						{t.freunde.zuViele(gewaehlt.length - PLAETZE)}
					</p>{/if}
				<input type="hidden" name="j" value={data.jahr} />
				<div class="knoepfe">
					<button disabled={zuViele || !gewaehlt.length}>{t.verleihen}</button>
					<button
						class="still"
						formmethod="POST"
						formaction="/einladung"
						disabled={zuViele || !gewaehlt.length}
					>
						{t.einladung.anlegen}
					</button>
				</div>
				<p class="leise">{t.einladung.anlegenHinweis}</p>
			</form>
		{:else}
			<h2>{t.freunde.niemand}</h2>
			<p>{t.freunde.niemandText}</p>
		{/if}
		<aside>
			{#if data.zu.length}
				<p>{t.freunde.zu(data.zu.length)}</p>
				<button type="button" onclick={() => kopiere('alle')}>
					{kopiert === 'alle' ? t.freunde.kopiert : t.freunde.kopieren}
				</button>
				<details>
					<summary>{t.freunde.werFehlt}</summary>
					<p class="leise">{t.freunde.anschreibenHinweis}</p>
					<ul>
						{#each data.zu as f, i (f.steamid)}
							<li>
								<Wimpel
									name={spitznamen.von(f.steamid) ?? f.name}
									farbe={FARBEN[i % FARBEN.length]}
									bild={f.bild}
								/>
								<a
									class="name"
									href="https://steamcommunity.com/profiles/{f.steamid}"
									target="_blank"
									rel="noreferrer"
								>
									<Name steamid={f.steamid} name={f.name} />
								</a>
								<a
									class="anschreiben"
									href="steam://friends/message/{f.steamid}"
									aria-label={t.freunde.anschreibenAn(f.name)}
									onclick={() => kopiere(f.steamid)}
								>
									{kopiert === f.steamid ? t.freunde.kopiert : t.freunde.anschreiben}
								</a>
							</li>
						{/each}
					</ul>
				</details>
			{/if}
			{#if data.fehler}
				<p>{t.freunde.fehler(data.fehler)}</p>
			{/if}
			{#if data.ungeprueft}
				<p>{t.freunde.ungeprueft(data.ungeprueft)}</p>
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
	.einladungen {
		margin-bottom: 36px;
	}
	.einladungen ul {
		display: grid;
		gap: 10px;
	}
	.einladungen a {
		display: grid;
		gap: 2px;
		padding: 12px 14px;
		border: 1px solid var(--linie);
		border-left: 4px solid var(--messing);
		color: inherit;
		text-decoration: none;
	}
	.einladungen a:hover strong {
		text-decoration: underline;
	}
	.einladungen small {
		color: var(--leise);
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
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		border-bottom: 1px solid var(--linie);
	}
	.stift {
		flex: none;
		width: 44px;
		min-height: 44px;
		justify-content: center;
		margin-left: 6px;
		padding: 0;
		background: none;
		border: 0;
		color: var(--leise);
	}
	.stift:hover,
	.stift[aria-expanded='true'] {
		color: var(--tinte);
		background: var(--linie);
	}
	.stift svg {
		width: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.spitzname {
		margin-bottom: 10px;
	}
	.leise {
		color: var(--leise);
		margin-bottom: 18px;
	}
	label {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 52px;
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
	details {
		width: 100%;
	}
	summary {
		cursor: pointer;
		font-weight: 700;
		padding-block: 10px;
	}
	details li {
		gap: 12px;
	}
	details .name,
	.anschreiben {
		display: inline-flex;
		column-gap: 0.3em;
		align-items: center;
		min-height: 48px;
	}
	aside {
		margin-top: 36px;
		display: grid;
		gap: 12px;
		justify-items: start;
	}
	.knoepfe + .leise {
		margin-top: 12px;
	}
</style>
