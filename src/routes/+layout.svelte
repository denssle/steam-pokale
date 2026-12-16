<script lang="ts">
	import '@fontsource/alfa-slab-one/400.css';
	import '@fontsource-variable/archivo';
	import '../app.css';

	let { children } = $props();
</script>

{@render children()}

<footer class="band">
	<p>
		Privates Spaßprojekt, gehört nicht zu Valve oder Steam. Wir lesen nur Rückblicke, die ihre
		Besitzer auf „Öffentlich“ gestellt haben, und merken sie uns höchstens eine Stunde im
		Arbeitsspeicher. Wer sich anmeldet, bekommt dafür ein Cookie, das nach zwölf Stunden verfällt.
	</p>
</footer>

<style>
	footer {
		font-size: 0.88rem;
		color: #c3d6ca;
	}
	footer p {
		max-width: 70ch;
		margin-left: max(0px, calc((100% - 1120px) / 2));
	}
</style>
