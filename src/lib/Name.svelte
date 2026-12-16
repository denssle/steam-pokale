<script lang="ts">
	import { spitznamen } from './spitznamen.svelte.js';

	let { steamid, name }: { steamid: string; name: string } = $props();
	const spitzname = $derived(spitznamen.von(steamid));
</script>

{#if spitzname && spitzname !== name}{spitzname} <small>({name})</small>{:else}{name}{/if}

<style>
	small {
		font-size: 0.8em;
		font-weight: 400;
		opacity: 0.8;
	}
</style>
