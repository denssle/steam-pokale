<script lang="ts">
	let { form = 0 }: { form?: number } = $props();
</script>

<!-- Drei Bauformen, damit das Regal nicht nach Großbestellung aussieht. -->
<svg viewBox="0 0 80 96" aria-hidden="true">
	<path d="M20 80h40v14H20z" fill="var(--holz)" />
	<path d="M40 80h20v14H40z" fill="var(--holz-dunkel)" />
	<path d="M29 84h22v6H29z" fill="var(--messing)" />
	{#if form % 3 === 0}
		<path
			d="M22 18H8c0 18 6 26 18 27M58 18h14c0 18-6 26-18 27"
			fill="none"
			stroke="var(--messing-dunkel)"
			stroke-width="5"
		/>
		<path
			d="M18 8h44c0 30-6 46-18 49v13h10v10H26V70h10V57C24 54 18 38 18 8z"
			fill="var(--messing)"
		/>
		<path d="M40 8h22c0 30-6 46-18 49v13h10v10H40z" fill="var(--messing-dunkel)" opacity=".65" />
		<path d="M24 13h6c0 18 2 28 6 36-8-6-12-19-12-36z" fill="#fff" opacity=".55" />
	{:else if form % 3 === 1}
		<path
			d="M26 4h28l-5 40c-1 8-4 12-6 13v13h9v10H28V70h9V57c-2-1-5-5-6-13z"
			fill="var(--messing)"
		/>
		<path
			d="M40 4h14l-5 40c-1 8-4 12-6 13v13h9v10H40z"
			fill="var(--messing-dunkel)"
			opacity=".65"
		/>
		<path d="M30 9h5l2 36c-3-3-4-9-4-12z" fill="#fff" opacity=".55" />
	{:else}
		<path d="M36 50h8v20h10v10H26V70h10z" fill="var(--messing-dunkel)" />
		<path d="m40 3 8 16 18 3-13 12 3 18-16-8-16 8 3-18-13-12 18-3z" fill="var(--messing)" />
		<path d="m40 3 8 16 18 3-13 12 3 18-16-8z" fill="var(--messing-dunkel)" opacity=".5" />
		<path d="m37 14-5 10-9 2z" fill="#fff" opacity=".55" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
	}
</style>
