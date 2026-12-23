// Bar stock math, kept apart from the drawing so it can be tested.
// Order of modifiers: par × busy × (1 + safety) → round up to whole bottles → gap to on hand → round up to whole cases.
export type Item = { name: string; par: number; onHand: number; price: number; caseSize: number }; // price: € per bottle
export type Mods = { busy: number; safety: number; cases: boolean }; // busy 1–2 (×), safety 0–0.5 (share of par)

export const NO_MODS: Mods = { busy: 1, safety: 0, cases: false };

export function line(i: Item, m: Mods) {
	const target = Math.ceil(i.par * m.busy * (1 + m.safety) - 1e-9); // −1e-9: 10 × 1.1 is 11.000000000000002 in JS; it must stay 11, not round up to 12
	const need = Math.max(0, target - i.onHand);
	const caseCount = m.cases ? Math.ceil(need / i.caseSize) : 0;
	const order = m.cases ? caseCount * i.caseSize : need;
	return { target, need, order, caseCount, spare: order - need, cost: order * i.price };
}

export function totals(items: Item[], m: Mods) {
	const lines = items.map((i) => line(i, m));
	return {
		bottles: lines.reduce((s, l) => s + l.order, 0),
		cases: lines.reduce((s, l) => s + l.caseCount, 0),
		spare: lines.reduce((s, l) => s + l.spare, 0),
		cost: lines.reduce((s, l) => s + l.cost, 0)
	};
}
