// Site colors (blendorsefaj.com app.css). The site passes ?theme=light|dark to the iframe;
// opened on its own, a demo follows the system setting.
const LIGHT = { bg: '#fcfcfd', tone: '#e4e4ea', line: '#d9d9e0', text: '#1c2024', mute: '#60646c' };
const DARK = { bg: '#111113', tone: '#2a2c30', line: '#363a3f', text: '#edeef0', mute: '#afb3ba' };
export type Colors = typeof LIGHT;

export function theme(): Colors {
	const q = new URLSearchParams(location.search).get('theme');
	const dark = q ? q === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
	document.documentElement.dataset.theme = dark ? 'dark' : 'light';
	return dark ? DARK : LIGHT;
}

export function hex(c: string): [number, number, number] {
	const n = parseInt(c.slice(1), 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
