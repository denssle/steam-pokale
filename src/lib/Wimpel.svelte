<script lang="ts">
	interface Props {
		name: string;
		farbe: string;
		/** Kennung des Profilbilds, null: dann steht der Anfangsbuchstabe drauf */
		bild?: string | null;
		gross?: boolean;
	}
	let { name, farbe, bild = null, gross = false }: Props = $props();
	const buchstabe = $derived([...name][0]?.toUpperCase() ?? '?');

	/** Kaputte Bilder ganz weg, auch wenn der Fehler schon vor dem Start von Svelte passiert ist. */
	function nurWennDa(img: HTMLImageElement) {
		const pruefe = () => (img.hidden = img.complete && img.naturalWidth === 0);
		pruefe();
		img.addEventListener('error', pruefe);
		img.addEventListener('load', pruefe);
	}
</script>

<!-- Das Bild liegt über dem Buchstaben: Lädt es nicht, bleibt der normale Wimpel übrig. -->
<span class="wimpel" class:gross aria-hidden="true">
	<svg viewBox="0 0 30 38">
		<path d="M2 3h26v19L15 36 2 22z" fill={farbe} />
		<path d="M15 3h13v19L15 36z" fill="#000" opacity=".16" />
		<path d="M0 1h30v3H0z" fill="var(--messing)" />
		<text x="15" y="20" text-anchor="middle">{buchstabe}</text>
	</svg>
	{#if bild}<img
			src="/bild/{bild}"
			alt=""
			loading="lazy"
			decoding="async"
			{@attach nurWennDa}
		/>{/if}
</span>

<style>
	.wimpel {
		position: relative;
		display: inline-block;
		width: 32px;
		flex: none;
		vertical-align: middle;
	}
	.gross {
		width: 60px;
	}
	svg {
		display: block;
		width: 100%;
	}
	text {
		font: 15px var(--titel);
		fill: #fff;
	}
	/* 26 × 26 im Raster des Wimpels, unten so angeschnitten, dass die Farbe stehen bleibt. */
	img {
		position: absolute;
		left: calc(100% * 2 / 30);
		top: calc(100% * 4 / 38);
		width: calc(100% * 26 / 30);
		aspect-ratio: 1;
		object-fit: cover;
		clip-path: polygon(0 0, 100% 0, 100% 62%, 73% 91%, 27% 91%, 0 62%);
	}
</style>
