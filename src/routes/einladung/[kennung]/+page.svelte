<script lang="ts">
	import Name from '#lib/Name.svelte';
	import Runde from '#lib/Runde.svelte';
	import { spitznamen } from '#lib/spitznamen.svelte.js';
	import { TEXTE } from '#lib/texte/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(TEXTE[data.sprache]);
	const adresse = $derived(`/einladung/${data.kennung}`);
	/** Alle anderen in der Einladung, auch wer den Rückblick noch nicht freigegeben hat. Selbst tritt man aus. */
	const andere = $derived([...data.leute, ...data.fehlende].filter((p) => p.steamid !== data.ich));
</script>

<Runde
	{data}
	name={data.einladungsname}
	adresse={(j) => (j === data.eigenesJahr ? adresse : `${adresse}?j=${j}`)}
>
	{#snippet kopf({ kopiere, kopiert })}
		<p class="neu">{t.einladung.kennzeichen}</p>
		<div class="knoepfe">
			{#if !data.dabei && !data.voll && data.login}
				<form method="POST" action="{adresse}?/beitreten">
					<button>{t.einladung.beitreten}</button>
				</form>
			{/if}
			<button type="button" class:still={!data.dabei && !data.voll} onclick={kopiere}>
				{kopiert ? t.runde.kopiert : t.einladung.kopieren}
			</button>
			{#if data.dabei}
				<form method="POST" action="{adresse}?/rausnehmen">
					<button class="still">{t.einladung.austreten}</button>
				</form>
			{/if}
		</div>
		{#if data.dabei}
			<p class="dazu">{t.einladung.dabei}</p>
		{:else if data.voll}
			<p class="dazu">{t.runde.voll}</p>
		{:else if data.login}
			<p class="dazu">
				{data.angemeldet ? t.einladung.beitretenAngemeldet : t.runde.mitmachenHinweis}
			</p>
		{/if}
		<p class="dazu">{t.einladung.bis(t.f.tag(data.bis))}</p>
		{#if data.ersteller}
			<details class="verwalten">
				<summary>{t.einladung.verwalten}</summary>
				<form class="benennen" method="POST" action="{adresse}?/benennen">
					<label for="name">{t.einladung.name}</label>
					<div>
						<input
							id="name"
							name="name"
							value={data.einladungsname ?? ''}
							maxlength={60}
							placeholder={t.einladung.namePlatzhalter}
							autocomplete="off"
						/>
						<button class="klein">{t.einladung.speichern}</button>
					</div>
					<p class="leise">{t.einladung.nameHinweis}</p>
				</form>
				{#if andere.length}<ul>
						{#each andere as p (p.steamid)}
							<li>
								<span class="wer"><Name steamid={p.steamid} name={p.name} /></span>
								<form method="POST" action="{adresse}?/rausnehmen">
									<input type="hidden" name="wer" value={p.steamid} />
									<button
										class="still klein"
										aria-label={t.einladung.entfernenAus(spitznamen.von(p.steamid) ?? p.name)}
									>
										{t.einladung.entfernen}
									</button>
								</form>
							</li>
						{/each}
					</ul>{/if}
			</details>
		{/if}
	{/snippet}
</Runde>

<style>
	.verwalten {
		margin-top: 18px;
	}
	summary {
		padding-block: 11px;
		cursor: pointer;
		font-weight: 700;
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 8px 0 0;
		max-width: 36rem;
	}
	li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		padding-block: 4px;
		border-bottom: 1px solid rgb(255 255 255 / 0.15);
	}
	.wer {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	form {
		flex-shrink: 0;
	}
	.benennen {
		margin-top: 8px;
		max-width: 36rem;
	}
	.benennen label {
		display: block;
		font-weight: 700;
	}
	.benennen div {
		display: flex;
		gap: 10px;
		margin-top: 6px;
	}
	.benennen input {
		flex: 1;
		min-width: 0;
		min-height: 44px;
		padding: 0 12px;
		font: inherit;
		border: 2px solid currentColor;
		border-radius: 4px;
		background: rgb(255 255 255 / 0.08);
		color: inherit;
	}
	.leise {
		margin-top: 6px;
		color: #c3d6ca;
		font-size: 0.9rem;
	}
	.klein {
		min-height: 44px;
		padding: 0 14px;
	}
</style>
