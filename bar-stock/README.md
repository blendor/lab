The weekly job behind every bar: count the bottles, compare with par, order the difference. Here the count is a bar you can drag.

## How it works

- **Par** is the stock a bar wants on the shelf at the start of the week (the vertical line).
- **On hand** is what the count found (the solid bar).
- **To order** is the gap between the two, `par − on hand`, never below zero. It is drawn in dots, so the eye reads it as "missing".
- The total multiplies each order by the bottle price and adds them up.

## Modifiers

They apply in this order:

1. **Busy week** (1.0–2.0×) multiplies par, for an event or a holiday weekend.
2. **Safety stock** (0–50 %) adds a buffer on top: `target = par × busy × (1 + safety)`, rounded up to a whole bottle.
3. **Order in cases** rounds each order up to whole cases (6 for spirits, 24 for mixers). The extra bottles show as an outlined "case spare" box.

When the target moves away from par, par stays as a dotted line, so you can see how much the modifiers added.

The numbers are sample values, not a real bar's.

## Built to be light

- No libraries, no canvas: each bar is a few CSS widths driven by custom properties.
- The math lives in `calc.ts`, apart from the drawing, with tests (`bun test`).
- Each bar is a real range input on top of the drawing, so mouse, touch and keyboard all work, and screen readers hear "8 on hand, par 12, order 4".

## Try

- Drag Vodka up to par and watch the total drop.
- Set Busy week to 1.5× and see every target line jump right.
- Turn on cases: Tonic needs 28 bottles, so it orders 2 cases of 24 and keeps 20 spare.
- Push Whisky above par: the dots disappear and the row says "ok".
- Use Tab and the arrow keys to count without a mouse.
