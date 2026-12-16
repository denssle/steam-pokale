<script lang="ts">
	let { text, href }: { text: string; href: string } = $props();
	// „Davor [Linktext] danach“
	const teile = $derived(/^([^[]*)\[([^\]]*)\](.*)$/s.exec(text));
	const extern = $derived(href.startsWith('https://'));
</script>

{#if teile}{teile[1]}<a {href} rel={extern ? 'noreferrer' : undefined}>
		{teile[2]}
	</a>{teile[3]}{:else}{text}{/if}

<style>
	/* Größere Fläche zum Antippen, ohne die Zeilen auseinanderzuschieben. */
	a {
		padding-block: 15px;
	}
</style>
