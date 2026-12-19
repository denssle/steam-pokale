<script lang="ts">
	import { JAHRE } from '#lib/runde.js';

	/** Eine Auswahl für Freunde und Runde: Wer umschaltet, nimmt das Jahr beim Seitenwechsel mit. */
	let { jahr, adresse, label }: { jahr: number; adresse: (jahr: number) => string; label: string } =
		$props();
</script>

<nav aria-label={label}>
	{#each [...JAHRE].reverse() as j (j)}
		<a href={adresse(j)} aria-current={j === jahr ? 'page' : undefined}>{j}</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
		/* Die Zahlen bündig unter der Überschrift, die Klickfläche ragt nach links. */
		margin: 6px 0 14px -10px;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 10px;
		color: inherit;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	a[aria-current='page'] {
		color: var(--messing);
		text-decoration: none;
		box-shadow: inset 0 -3px var(--messing);
	}
</style>
