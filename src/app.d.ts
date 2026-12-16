declare global {
	/** Kurzer Commit-Hash des Builds (vite.config.ts). */
	const __APP_COMMIT__: string;

	namespace App {}
}

export {};
