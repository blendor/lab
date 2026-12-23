// Why these tests: a wrong order costs real money (too much stock) or a dry bar (too little).
import { describe, expect, test } from 'bun:test';
import { line, NO_MODS, totals, type Item } from './calc';

const gin: Item = { name: 'Gin', par: 12, onHand: 8, price: 14.5, caseSize: 6 };

describe('plain par', () => {
	test('orders the gap to par', () => expect(line(gin, NO_MODS)).toMatchObject({ target: 12, order: 4, cost: 58 }));
	test('never orders a negative amount when stock is above par', () => expect(line({ ...gin, onHand: 15 }, NO_MODS).order).toBe(0));
});

describe('modifiers', () => {
	test('busy week raises the target, not the stock', () => expect(line(gin, { ...NO_MODS, busy: 1.5 })).toMatchObject({ target: 18, order: 10 }));
	test('safety stock adds a share of par on top', () => expect(line(gin, { ...NO_MODS, safety: 0.25 }).target).toBe(15));
	test('busy and safety stack (multiply), and part bottles round up', () => expect(line(gin, { busy: 1.5, safety: 0.1, cases: false }).target).toBe(20)); // 12 × 1.5 × 1.1 = 19.8
	test('float noise does not add a bottle', () => expect(line({ ...gin, par: 10 }, { ...NO_MODS, safety: 0.1 }).target).toBe(11)); // 10 × 1.1 = 11.000000000000002 in JS
	test('cases round the order up to whole cases and report the spare bottles', () => {
		expect(line(gin, { ...NO_MODS, cases: true })).toMatchObject({ need: 4, order: 6, caseCount: 1, spare: 2, cost: 87 });
	});
	test('no case is ordered when nothing is needed', () => expect(line({ ...gin, onHand: 12 }, { ...NO_MODS, cases: true })).toMatchObject({ order: 0, caseCount: 0 }));
});

describe('totals', () => {
	test('sum bottles, cases, spare and cost over all items', () => {
		const tonic: Item = { name: 'Tonic', par: 48, onHand: 20, price: 0.9, caseSize: 24 };
		expect(totals([gin, tonic], { ...NO_MODS, cases: true })).toEqual({ bottles: 54, cases: 3, spare: 22, cost: 87 + 48 * 0.9 });
	});
});
