import type { Sprache } from '#lib/texte/index.js';

declare global {
	/** Kurzer Commit-Hash des Builds (vite.config.ts). */
	const __APP_COMMIT__: string;

	namespace App {
		interface Locals {
			sprache: Sprache;
		}
	}
}

export {};
