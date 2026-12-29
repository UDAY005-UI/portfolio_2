"use client";

import { useEffect, useRef } from "react";

const VERTEX = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform sampler2D mask;
uniform float time;
uniform float aspect;
uniform vec3 colors[8];

void main() {
  float alpha = texture2D(mask, vUv).a;
  if (alpha == 0.0) discard;

  vec2 p = vec2(vUv.x * aspect, vUv.y) * 1.8;
  float t = time * 0.7;

  for (float i = 1.0; i < 4.0; i++) {
    p.x += 0.35 / i * sin(i * 1.8 * p.y + t + i);
    p.y += 0.35 / i * cos(i * 1.4 * p.x - t * 0.8 + i * 2.0);
  }

  float x = fract((p.x * 0.55 + p.y) * 0.85 - time * 0.45) * 8.0;
  vec3 color = colors[0];

  for (int i = 1; i < 8; i++) {
    color = mix(color, colors[i], smoothstep(float(i) - 0.75, float(i), x));
  }
  color = mix(color, colors[0], smoothstep(7.25, 8.0, x));

  gl_FragColor = vec4(color * alpha, alpha);
}
`;

const PALETTES = {
  onDark: ["#7b6cff", "#c56bff", "#ff4fa0", "#ff5f57", "#ffa23a", "#ffe45c", "#3ee6a8", "#38c6ff"],
  onLight: ["#2b1a6f", "#6a1b9a", "#c2186b", "#d32f2f", "#e8590c", "#b07d00", "#0b7a55", "#0b5fa5"],
};

function toRgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

type Props = {
  words: string[];
  active: boolean;
  palette: keyof typeof PALETTES;
};

export default function LiquidText({ words, active, palette }: Props) {
  const wrapper = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = wrapper.current;
    const surface = canvas.current;
    const gl = surface?.getContext("webgl");
    if (!root?.parentElement || !surface || !gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const program = gl.createProgram()!;
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const time = gl.getUniformLocation(program, "time");
    const aspect = gl.getUniformLocation(program, "aspect");
    gl.uniform3fv(
      gl.getUniformLocation(program, "colors"),
      new Float32Array(PALETTES[palette].flatMap(toRgb)),
    );

    const mask = document.createElement("canvas");
    let frame = 0;

    const draw = (now: number) => {
      gl.uniform1f(time, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const spans = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));

      root.style.fontSize = "100px";
      const used =
        Math.max(...spans.map((s) => s.offsetLeft + s.offsetWidth)) -
        Math.min(...spans.map((s) => s.offsetLeft));
      if (!used) return;
      root.style.fontSize = `${Math.min((100 * (root.clientWidth - 8)) / used, 240)}px`;

      const width = root.clientWidth;
      const height = root.clientHeight;
      if (!width || !height) return;

      const ratio = Math.min(window.devicePixelRatio, 2);
      surface.width = mask.width = Math.round(width * ratio);
      surface.height = mask.height = Math.round(height * ratio);

      const ctx = mask.getContext("2d")!;
      ctx.scale(ratio, ratio);

      spans.forEach((word) => {
        const style = getComputedStyle(word);
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        ctx.letterSpacing = style.letterSpacing;
        const text = word.textContent ?? "";
        const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText(text);
        const baseline = word.offsetTop + (word.offsetHeight - up - down) / 2 + up;
        ctx.fillText(text, word.offsetLeft, baseline, word.offsetWidth);
      });

      gl.viewport(0, 0, surface.width, surface.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      gl.uniform1f(aspect, width / height);
      draw(performance.now());
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(root.parentElement);
    const { fontFamily } = getComputedStyle(root);
    document.fonts.load(`100px ${fontFamily}`).finally(resize);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (active && !reduced) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
    };
  }, [active, palette]);

  return (
    <h2
      ref={wrapper}
      className="relative flex w-full flex-col items-center whitespace-nowrap py-[0.15em] font-asset text-[2rem] font-normal leading-[1.05] tracking-tighter md:-mt-[0.18em] md:flex-row md:items-start md:justify-center md:gap-x-[0.25em] md:leading-[1.15]"
    >
      {words.map((word) => (
        <span key={word} data-word className="inline-block shrink-0 text-transparent">
          {word}
        </span>
      ))}
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </h2>
  );
}