<script lang="ts">
	import '@fontsource/alfa-slab-one/400.css';
	import '@fontsource-variable/archivo';
	import '../app.css';
	import { page } from '$app/state';

	let { children, data } = $props();
	// Start- und Freundesseite haben ihre eigenen Knöpfe, überall sonst steht er oben.
	const eigenerKnopf = $derived(!page.error && ['/', '/freunde'].includes(page.url.pathname));
</script>

{#if data.login && !eigenerKnopf}
	<nav class="band" aria-label="Anmeldung">
		<a href="/">Steam-Pokale</a>
		{#if data.angemeldet}
			<a class="knopf" href="/freunde">Zu deinen Freunden</a>
		{:else}
			<a class="knopf" href="/login" data-sveltekit-reload>Mit Steam anmelden</a>
		{/if}
	</nav>
{/if}

{@render children()}

<footer class="band">
	<p>
		Privates Spaßprojekt, gehört nicht zu Valve oder Steam. Wir lesen nur Rückblicke, die ihre
		Besitzer auf „Öffentlich“ gestellt haben, und merken sie uns höchstens eine Stunde im
		Arbeitsspeicher. Wer sich anmeldet, bekommt dafür ein Cookie, das nach zwölf Stunden verfällt.
	</p>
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
		font-family: var(--titel);
	}
	footer {
		font-size: 0.88rem;
		color: #c3d6ca;
	}
	footer p {
		max-width: 70ch;
		margin-left: max(0px, calc((100% - 1120px) / 2));
	}
</style>
