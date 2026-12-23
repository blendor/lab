// Dither field: blobs move in JS (cheap), the shader does the rest.
// Pauses when hidden or off-screen, caps at 30 fps, and draws one still frame with Reduce Motion.
import frag from './field.frag?raw';
import { theme, hex } from '../shared/theme';
import { fullscreenProgram } from '../shared/gl';

const canvas = document.getElementById('c') as HTMLCanvasElement;
const form = document.getElementById('controls') as HTMLFormElement;
const gl = canvas.getContext('webgl2', { antialias: false });

if (!gl) {
	canvas.hidden = true;
	form.hidden = true;
	(document.getElementById('fallback') as HTMLElement).hidden = false;
} else {
	run(gl);
}

function run(gl: WebGL2RenderingContext) {
	const prog = fullscreenProgram(gl, frag);
	const u = (n: string) => gl.getUniformLocation(prog, n);
	const loc = { res: u('uRes'), cell: u('uCell'), blobs: u('uBlobs'), count: u('uCount'), bg: u('uBg'), dot: u('uDot') };

	const reduce = matchMedia('(prefers-reduced-motion: reduce)');
	const colors = theme();
	const pointer = { x: 0.5, y: 0.5, on: false };
	const state = { cell: 9, speed: 1, blobs: 3, strong: false };

	// Each blob drifts on its own slow Lissajous path (cycles of 9–23 s).
	const paths = Array.from({ length: 6 }, (_, i) => ({
		ax: 0.28 + 0.05 * (i % 3), ay: 0.24 + 0.04 * ((i + 1) % 3),
		fx: (2 * Math.PI) / (9 + i * 2.7), fy: (2 * Math.PI) / (11 + i * 2.3),
		px: i * 1.7, py: i * 2.9, r: 0.11 + 0.025 * ((i * 7) % 4)
	}));
	const blobs = new Float32Array(18);

	function resize() {
		const dpr = Math.min(devicePixelRatio || 1, 2);
		canvas.width = Math.round(canvas.clientWidth * dpr);
		canvas.height = Math.round(canvas.clientHeight * dpr);
		gl.viewport(0, 0, canvas.width, canvas.height);
	}

	let t = 0;
	function draw() {
		const dpr = Math.min(devicePixelRatio || 1, 2);
		paths.forEach((p, i) => {
			let x = 0.5 + p.ax * Math.sin(p.fx * t + p.px);
			let y = 0.5 + p.ay * Math.sin(p.fy * t + p.py);
			if (pointer.on) {
				// Lean toward the pointer, nearer blobs more.
				x += (pointer.x - x) * 0.35;
				y += (pointer.y - y) * 0.35;
			}
			blobs.set([x, y, p.r], i * 3);
		});
		gl.useProgram(prog);
		gl.uniform2f(loc.res, canvas.width, canvas.height);
		gl.uniform1f(loc.cell, state.cell * dpr);
		gl.uniform3fv(loc.blobs, blobs);
		gl.uniform1i(loc.count, state.blobs);
		gl.uniform3fv(loc.bg, hex(colors.bg));
		gl.uniform3fv(loc.dot, hex(state.strong ? colors.text : colors.tone));
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	// Loop: runs only while visible, on screen and motion is allowed.
	let visible = true, raf = 0, last = 0;
	const FRAME = 1000 / 30;
	function frame(now: number) {
		raf = requestAnimationFrame(frame);
		if (now - last < FRAME) return;
		t += (Math.min(now - last, 100) / 1000) * state.speed;
		last = now;
		draw();
	}
	function sync() {
		const go = visible && !document.hidden && !reduce.matches && state.speed > 0;
		if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
		if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
		if (!go) draw(); // keep a correct still frame
	}

	new ResizeObserver(() => { resize(); draw(); }).observe(canvas);
	new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
	document.addEventListener('visibilitychange', sync);
	reduce.addEventListener('change', sync);

	canvas.addEventListener('pointermove', (e) => {
		const r = canvas.getBoundingClientRect();
		pointer.x = (e.clientX - r.left) / r.width;
		pointer.y = 1 - (e.clientY - r.top) / r.height;
		if (!raf) draw();
	});

	form.addEventListener('input', () => {
		const f = new FormData(form);
		state.cell = Number(f.get('cell'));
		state.speed = Number(f.get('speed'));
		state.blobs = Number(f.get('blobs'));
		state.strong = f.has('strong');
		pointer.on = f.has('pointer');
		form.querySelectorAll('output').forEach((o) => {
			o.value = (o.previousElementSibling as HTMLInputElement).value;
		});
		sync();
		draw();
	});

	resize();
	sync();
}
