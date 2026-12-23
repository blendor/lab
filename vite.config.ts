// One build for the whole lab: every folder with index.html + meta.json is an Experiment.
// The build also writes dist/manifest.json (meta + README per Experiment) for blendorsefaj.com/lab (DD-0008).
import { defineConfig, type Plugin } from 'vite';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = import.meta.dirname;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type Meta = {
	title: string;
	summary: string;
	date: string; // YYYY-MM-DD
	tags: string[];
	status: 'draft' | 'published' | 'archived';
	thumb?: string; // file in the folder, optional
};

function experiments() {
	return readdirSync(root, { withFileTypes: true })
		.filter((d) => d.isDirectory() && existsSync(resolve(root, d.name, 'meta.json')))
		.map((d) => {
			const dir = resolve(root, d.name);
			if (!SLUG.test(d.name)) throw new Error(`lab: folder "${d.name}" is not a valid slug`);
			if (!existsSync(resolve(dir, 'index.html'))) throw new Error(`lab: ${d.name} has meta.json but no index.html`);
			const meta = JSON.parse(readFileSync(resolve(dir, 'meta.json'), 'utf8')) as Meta;
			for (const k of ['title', 'summary', 'date', 'status'] as const)
				if (!meta[k]) throw new Error(`lab: ${d.name}/meta.json needs "${k}"`);
			const readme = existsSync(resolve(dir, 'README.md')) ? readFileSync(resolve(dir, 'README.md'), 'utf8') : '';
			return { slug: d.name, ...meta, tags: meta.tags ?? [], readme };
		});
}

function manifest(): Plugin {
	return {
		name: 'lab-manifest',
		generateBundle() {
			const items = experiments().sort((a, b) => b.date.localeCompare(a.date));
			this.emitFile({ type: 'asset', fileName: 'manifest.json', source: JSON.stringify({ version: 1, items }, null, 2) });
		}
	};
}

export default defineConfig({
	plugins: [manifest()],
	// The site frames demos with sandbox="allow-scripts" (origin "null"), so module scripts need CORS.
	// GitHub Pages sends this header; the local servers copy it.
	server: { headers: { 'Access-Control-Allow-Origin': '*' } },
	preview: { headers: { 'Access-Control-Allow-Origin': '*' } },
	build: {
		target: 'es2022',
		rollupOptions: {
			input: Object.fromEntries([
				['index', resolve(root, 'index.html')],
				...experiments().map((e) => [e.slug, resolve(root, e.slug, 'index.html')])
			])
		}
	}
});
