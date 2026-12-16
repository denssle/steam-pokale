<script lang="ts">
	let { name, farbe, gross = false }: { name: string; farbe: string; gross?: boolean } = $props();
	const buchstabe = $derived([...name][0]?.toUpperCase() ?? '?');
</script>

<!-- Vereinswimpel statt Avatar: So muss kein Browser Bilder bei Steam abholen. -->
<svg class:gross viewBox="0 0 30 38" aria-hidden="true">
	<path d="M2 3h26v19L15 36 2 22z" fill={farbe} />
	<path d="M15 3h13v19L15 36z" fill="#000" opacity=".16" />
	<path d="M0 1h30v3H0z" fill="var(--messing)" />
	<text x="15" y="20" text-anchor="middle">{buchstabe}</text>
</svg>

<style>
	svg {
		width: 24px;
		flex: none;
		vertical-align: middle;
	}
	.gross {
		width: 40px;
	}
	text {
		font: 15px var(--titel);
		fill: #fff;
	}
</style>
