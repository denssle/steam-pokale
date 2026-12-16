import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	STEAM_API_KEY: {
		description: 'Steam-Web-API-Key für Freundeslisten. Fehlt er, gibt es keinen Login-Knopf.',
		schema: (value) => value?.trim() ?? ''
	}
});
