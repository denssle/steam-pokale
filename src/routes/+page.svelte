<script lang="ts">
	import { enhance } from '$app/forms';
	import Pokal from '#lib/Pokal.svelte';
	import { HOECHSTENS, JAHR } from '#lib/runde.js';
	import type { PageProps } from './$types';

	let { form, data }: PageProps = $props();
	let laeuft = $state(false);
	const REGAL = ['Vollzeitstelle', 'Sitzfleisch', 'Nur mal probiert', 'Treue Seele', 'Drehtür'];
</script>

<svelte:head>
	<title>Steam-Pokale</title>
	<meta
		name="description"
		content="Vergleicht eure Steam-Rückblicke {JAHR} und verleiht Pokale, um die niemand gebeten hat."
	/>
</svelte:head>

<header class="band">
	<h1>Wer hat am würdevollsten seine Zeit verzockt?</h1>
	<p class="vorspann">
		Steam zeigt jedem seinen Rückblick {JAHR}. Hier kommen sie nebeneinander, und dann gibt es
		Pokale, um die niemand gebeten hat.
	</p>
	{#if data.fehlgeschlagen}
		<p class="patzer" role="alert">
			Die Anmeldung bei Steam hat nicht geklappt. Versuch es noch mal.
		</p>
	{/if}
	{#if data.login}
		<p class="anmelden">
			{#if data.angemeldet}
				<a class="knopf" href="/freunde">Zu deinen Freunden</a>
			{:else}
				<a class="knopf" href="/login" data-sveltekit-reload>Mit Steam anmelden</a>
				<span>Dann suchen wir deine Freunde selbst zusammen. Dein Passwort sieht nur Steam.</span>
			{/if}
		</p>
	{/if}
	<div class="regal" aria-hidden="true">
		{#each REGAL as titel, i (titel)}
			<div><Pokal form={i} /><span>{titel}</span></div>
		{/each}
	</div>
</header>

<main class="band papier">
	<form
		method="POST"
		use:enhance={() => {
			laeuft = true;
			return async ({ update }) => {
				await update({ reset: false });
				laeuft = false;
			};
		}}
	>
		<h2><label for="wer">Wer ist dabei?</label></h2>
		<p id="hilfe">
			Ein Replay-Link, Profil-Link oder Profilname pro Zeile, bis zu {HOECHSTENS} Leute.
		</p>
		<textarea
			id="wer"
			name="wer"
			rows="5"
			aria-describedby="hilfe"
			placeholder="https://s.team/y{JAHR % 100}/…"
			autocapitalize="off"
			spellcheck="false">{form?.eingabe ?? ''}</textarea
		>
		{#if form?.meldung}<p class="meldung" role="alert">{form.meldung}</p>{/if}
		<div class="knoepfe">
			<button disabled={laeuft}>{laeuft ? 'Steam wird befragt …' : 'Pokale verleihen'}</button>
			<a href="/runde?demo">Erst mal die Demo-Runde ansehen</a>
		</div>
	</form>

	<section>
		<h2>So gibst du deinen Rückblick frei</h2>
		<ol>
			<li>
				<a href="https://store.steampowered.com/replay" rel="noreferrer">Steam Replay</a> öffnen und anmelden.
			</li>
			<li>Ganz unten die Sichtbarkeit auf „Öffentlich“ stellen. „Nur Freunde“ reicht nicht.</li>
			<li>Link kopieren und hier einfügen.</li>
		</ol>
		<p>Keine Lust mehr? Stell ihn wieder um, dann bist du spätestens nach einer Stunde raus.</p>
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
	main {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		gap: 36px clamp(28px, 5vw, 72px);
		padding-inline: max(5vw, 16px, calc((100% - 1120px) / 2));
	}
	main > * {
		width: 100%;
		margin: 0;
	}
	form {
		display: grid;
		gap: 12px;
		align-content: start;
	}
	.knoepfe {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 22px;
	}
	.meldung {
		color: var(--rot);
		font-weight: 650;
		overflow-wrap: anywhere;
	}
	ol {
		padding-left: 1.3em;
	}
	li {
		margin-bottom: 8px;
	}
	@media (max-width: 720px) {
		main {
			grid-template-columns: minmax(0, 1fr);
		}
		.regal {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			font-size: 0.85rem;
		}
		.regal div:nth-child(n + 4) {
			display: none;
		}
	}
</style>
