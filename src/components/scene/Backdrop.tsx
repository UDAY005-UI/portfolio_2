import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Color,
  FramebufferTexture,
  LinearFilter,
  MathUtils,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Texture,
} from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { useGallery } from "@/store/useGallery";

const FADE_IN = 1.8;
const FADE_OUT = 0.85;
const RADII = [0.6, 1.1, 1.7];

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const blurShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 offset;
  varying vec2 vUv;
  void main() {
    vec4 color = texture2D(map, vUv) * 0.227027;
    color += (texture2D(map, vUv + offset * 1.384615) + texture2D(map, vUv - offset * 1.384615)) * 0.316216;
    color += (texture2D(map, vUv + offset * 3.230769) + texture2D(map, vUv - offset * 3.230769)) * 0.070270;
    gl_FragColor = color;
  }
`;

const mixShader = /* glsl */ `
  uniform sampler2D sharp;
  uniform sampler2D blurred;
  uniform vec3 tint;
  uniform float amount;
  varying vec2 vUv;
  void main() {
    vec3 color = mix(texture2D(sharp, vUv).rgb, texture2D(blurred, vUv).rgb, smoothstep(0.0, 0.6, amount));
    color = mix(color, tint, amount * 0.2);

    float sheen = smoothstep(0.2, 1.0, vUv.x * 0.4 + vUv.y * 0.6);
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    vec3 frost = vec3(0.6, 0.65, 0.72);
    color = mix(color, frost, amount * (0.03 + 0.03 * sheen));
    color += grain * 0.035 * amount;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function createFrame(width: number, height: number) {
  const texture = new FramebufferTexture(width, height);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

function createPipeline() {
  let frame = createFrame(1, 1);
  const ping = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const pong = ping.clone();
  const blur = new ShaderMaterial({
    vertexShader,
    fragmentShader: blurShader,
    uniforms: { map: { value: null as Texture | null }, offset: { value: new Vector2() } },
    depthTest: false,
    depthWrite: false,
  });
  const mix = new ShaderMaterial({
    vertexShader,
    fragmentShader: mixShader,
    uniforms: {
      sharp: { value: null as Texture | null },
      blurred: { value: pong.texture },
      tint: { value: new Color() },
      amount: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
  });
  const quad = new FullScreenQuad(blur);
  const size = new Vector2();

  const getFrame = (width: number, height: number) => {
    if (frame.image.width !== width || frame.image.height !== height) {
      frame.dispose();
      frame = createFrame(width, height);
    }
    return frame;
  };

  const dispose = () => {
    for (const resource of [frame, ping, pong, blur, mix, quad]) resource.dispose();
  };

  return { ping, pong, blur, mix, quad, size, getFrame, dispose };
}

export default function Backdrop({ color }: { color: string }) {
  const pipeline = useMemo(() => createPipeline(), []);
  const progress = useRef(0);

  useEffect(() => () => pipeline.dispose(), [pipeline]);

  useFrame(({ gl, scene, camera }, delta) => {
    const open = useGallery.getState().openedId !== null;
    const step = Math.min(delta, 0.05) / (open ? FADE_IN : FADE_OUT);
    progress.current = MathUtils.clamp(progress.current + (open ? step : -step), 0, 1);

    if (progress.current === 0) {
      camera.layers.enableAll();
      gl.render(scene, camera);
      return;
    }

    const { ping, pong, blur, mix, quad, size, getFrame } = pipeline;
    const amount = MathUtils.smootherstep(progress.current, 0, 1);

    gl.getDrawingBufferSize(size);
    const frame = getFrame(size.x, size.y);
    const width = Math.ceil(size.x / 2);
    const height = Math.ceil(size.y / 2);
    ping.setSize(width, height);
    pong.setSize(width, height);

    camera.layers.set(0);
    gl.render(scene, camera);
    gl.copyFramebufferToTexture(frame);

    quad.material = blur;
    let source: Texture = frame;
    for (const radius of RADII) {
      blur.uniforms.map.value = source;
      blur.uniforms.offset.value.set((radius * amount) / width, 0);
      gl.setRenderTarget(ping);
      quad.render(gl);

      blur.uniforms.map.value = ping.texture;
      blur.uniforms.offset.value.set(0, (radius * amount) / height);
      gl.setRenderTarget(pong);
      quad.render(gl);
      source = pong.texture;
    }

    mix.uniforms.sharp.value = frame;
    mix.uniforms.tint.value.set(color).convertLinearToSRGB();
    mix.uniforms.amount.value = amount;
    quad.material = mix;
    gl.setRenderTarget(null);
    quad.render(gl);

    const background = scene.background;
    scene.background = null;
    gl.autoClear = false;
    camera.layers.set(1);
    gl.render(scene, camera);
    gl.autoClear = true;
    scene.background = background;
    camera.layers.enableAll();
  }, 1);

  return null;
}