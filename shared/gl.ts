// Smallest WebGL2 setup for a full-screen fragment shader: one triangle, no buffers.
const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function shader(gl: WebGL2RenderingContext, type: number, src: string) {
	const s = gl.createShader(type)!;
	gl.shaderSource(s, src);
	gl.compileShader(s);
	if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
	return s;
}

export function fullscreenProgram(gl: WebGL2RenderingContext, frag: string) {
	const p = gl.createProgram()!;
	gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, VERT));
	gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, frag));
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link error');
	gl.bindVertexArray(gl.createVertexArray());
	return p;
}
