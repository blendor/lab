// Bar stock: par + reorder with modifiers (busy week, safety stock, cases). Math: calc.ts.
// Each bar is a native range input under a CSS bar, so drag, touch and keyboard all work.
import { theme } from '../shared/theme';
import { line, totals, type Item, type Mods } from './calc';

const SAMPLE: Item[] = [ // sample values, not a real bar's
	{ name: 'Gin', par: 12, onHand: 8, price: 14.5, caseSize: 6 },
	{ name: 'Vodka', par: 12, onHand: 3, price: 11.0, caseSize: 6 },
	{ name: 'Rum', par: 8, onHand: 6, price: 13.0, caseSize: 6 },
	{ name: 'Whisky', par: 6, onHand: 6, price: 18.0, caseSize: 6 },
	{ name: 'Tequila', par: 6, onHand: 1, price: 16.0, caseSize: 6 },
	{ name: 'Tonic', par: 48, onHand: 20, price: 0.9, caseSize: 24 },
	{ name: 'Cola', par: 48, onHand: 35, price: 0.8, caseSize: 24 }
];

theme();
const items = SAMPLE.map((i) => ({ ...i }));
const mods: Mods = { busy: 1, safety: 0, cases: false };
const eur = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const $ = (id: string) => document.getElementById(id)!;
const rows = $('rows');
const form = $('mods') as HTMLFormElement;

// Fixed scale per row: room for the largest target the modifiers allow (2 × 1.5 = 3 × par) would squash
// the bars, so the scale follows the current target and is rebuilt only when a modifier changes, never mid-drag.
const scaleOf = (i: Item) => Math.ceil(Math.max(i.par * 1.25, line(i, mods).target * 1.1, i.onHand + line(i, mods).order));
const pct = (v: number, max: number) => `${(Math.min(v, max) / max) * 100}%`;

function render() {
	rows.innerHTML = items
		.map((i, n) => `<li class="row">
	<label for="r${n}" class="name">${i.name}</label>
	<div class="track">
		<span class="fill"></span><span class="gap"></span><span class="spare"></span><span class="base"></span><span class="mark"></span>
		<input id="r${n}" type="range" min="0" max="${scaleOf(i)}" step="1" value="${i.onHand}" aria-describedby="o${n}">
	</div>
	<span class="nums"><span class="have"></span> / <span class="target"></span></span>
	<output id="o${n}" class="order"></output>
</li>`)
		.join('');
	rows.querySelectorAll('input').forEach((input, n) => input.addEventListener('input', () => {
		items[n].onHand = Number(input.value);
		update();
	}));
	update();
}

function update() {
	rows.querySelectorAll<HTMLLIElement>('.row').forEach((row, n) => {
		const i = items[n];
		const l = line(i, mods);
		const max = Number(row.querySelector('input')!.max);
		const s = row.style;
		s.setProperty('--on', pct(i.onHand, max));
		s.setProperty('--target', pct(l.target, max));
		s.setProperty('--par', pct(i.par, max));
		s.setProperty('--spare-from', pct(Math.max(i.onHand, l.target), max));
		s.setProperty('--spare', pct(l.spare, max));
		row.classList.toggle('ok', l.order === 0);
		row.classList.toggle('moved', l.target !== i.par);
		row.querySelector('.have')!.textContent = String(i.onHand);
		row.querySelector('.target')!.textContent = String(l.target);
		const qty = mods.cases && l.order ? `${l.caseCount}×${i.caseSize}` : `+${l.order}`;
		row.querySelector('output')!.textContent = l.order ? `${qty} · ${eur.format(l.cost)}` : 'ok';
		row.querySelector('input')!.setAttribute('aria-valuetext',
			`${i.onHand} on hand, target ${l.target}, order ${l.order}${mods.cases && l.order ? ` (${l.caseCount} cases)` : ''}`);
	});
	const t = totals(items, mods);
	$('count').textContent = mods.cases
		? `${t.cases} cases · ${t.bottles} bottles${t.spare ? ` (${t.spare} spare)` : ''}`
		: `${t.bottles} bottles to order`;
	$('sum').textContent = eur.format(t.cost);
}

function readMods() {
	const f = new FormData(form);
	mods.busy = Number(f.get('busy'));
	mods.safety = Number(f.get('safety')) / 100;
	mods.cases = f.has('cases');
	const [busyOut, safetyOut] = form.querySelectorAll('output');
	busyOut.value = `${mods.busy.toFixed(1)}×`;
	safetyOut.value = `${Math.round(mods.safety * 100)}%`;
}

form.addEventListener('input', () => {
	readMods();
	render(); // new scale per row
});

$('reset').addEventListener('click', () => {
	items.forEach((i, n) => (i.onHand = SAMPLE[n].onHand));
	form.reset();
	readMods();
	render();
});

render();
