/**
 * Hero WebGL scene (Three.js): a noise-displaced iridescent orb inside a
 * slowly drifting particle halo. Reacts to pointer movement and scroll.
 */
import * as THREE from "three"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const orbVertex = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vNoise;
${NOISE}
float disp(vec3 p){
  float n1 = snoise(p * uFreq + vec3(uTime * 0.22, uTime * 0.17, 0.0));
  float n2 = snoise(p * uFreq * 2.4 - vec3(0.0, uTime * 0.31, uTime * 0.19)) * 0.32;
  return (n1 + n2) * uAmp;
}
vec3 orthogonal(vec3 v){
  return normalize(abs(v.x) > abs(v.z) ? vec3(-v.y, v.x, 0.0) : vec3(0.0, -v.z, v.y));
}
void main(){
  vec3 n = normalize(normal);
  vec3 t = orthogonal(n);
  vec3 b = normalize(cross(n, t));
  float eps = 0.012;
  float d = disp(position);
  vec3 pd = position + n * d;
  vec3 p1 = position + t * eps; p1 += n * disp(p1);
  vec3 p2 = position + b * eps; p2 += n * disp(p2);
  vec3 dn = normalize(cross(p1 - pd, p2 - pd));
  vNoise = d;
  vec4 mv = modelViewMatrix * vec4(pd, 1.0);
  vViewPos = -mv.xyz;
  vNormal = normalize(normalMatrix * dn);
  gl_Position = projectionMatrix * mv;
}`

const orbFragment = /* glsl */ `
uniform float uTime;
uniform float uDark;
uniform vec3 uAccent;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vNoise;
// Shimmer between deep water blue and a pale tint of the accent
vec3 palette(float t){
  float w = 0.5 + 0.5 * cos(6.28318 * t);
  return mix(vec3(0.04, 0.2, 0.42), mix(uAccent, vec3(1.0), 0.3), w);
}
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPos);
  if (dot(N, V) < 0.0) N = -N;
  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.2);

  vec3 L = normalize(vec3(0.5, 0.9, 0.6));
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 80.0);
  float diff = max(dot(N, L), 0.0);

  float t = dot(N, vec3(0.25, 0.55, 0.15)) + vNoise * 1.6 + uTime * 0.04;
  vec3 iri = palette(t);

  vec3 core = mix(vec3(0.075, 0.072, 0.07), vec3(0.03), uDark);
  vec3 col = core + diff * 0.06;
  col = mix(col, iri, fres * 0.85);
  col += uAccent * pow(fres, 3.5) * 0.9;
  col += spec * 0.75;
  gl_FragColor = vec4(col, 1.0);
}`

const pointsVertex = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
attribute float aScale;
void main(){
  vec3 p = position;
  p.y += sin(uTime * 0.4 + position.x * 2.0) * 0.05;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aScale * uPixelRatio * (12.0 / -mv.z);
}`

const pointsFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uColor, a * uOpacity);
}`

export type HeroScene = { setIntro: () => gsap.core.Timeline }

export function createHeroScene(canvas: HTMLCanvasElement, reduced: boolean): HeroScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" })
  } catch {
    return null
  }

  const isMobile = window.matchMedia("(max-width: 767px)").matches
  const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 1.75)
  renderer.setPixelRatio(pixelRatio)
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.set(0, 0, 6.2)

  const root = new THREE.Group()
  scene.add(root)

  // --- Orb
  // "R G B" from global.css
  const glow = getComputedStyle(document.documentElement).getPropertyValue("--glow").trim().split(/\s+/)
  const orbUniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.2 },
    uFreq: { value: 0.8 },
    uDark: { value: 1 },
    uAccent: { value: new THREE.Color(`rgb(${glow.join(", ")})`) },
  }
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, isMobile ? 40 : 80),
    new THREE.ShaderMaterial({ vertexShader: orbVertex, fragmentShader: orbFragment, uniforms: orbUniforms }),
  )
  root.add(orb)

  // --- Particle halo
  const COUNT = isMobile ? 900 : 1800
  const positions = new Float32Array(COUNT * 3)
  const scales = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    const r = 1.9 + Math.pow(Math.random(), 1.6) * 3.2
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.55
    positions[i * 3 + 2] = r * Math.cos(phi)
    scales[i] = 0.6 + Math.random() * 1.8
  }
  const pointsGeo = new THREE.BufferGeometry()
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  pointsGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1))
  const pointsUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uColor: { value: new THREE.Color("#ecebe6") },
    uOpacity: { value: 0.7 },
  }
  const points = new THREE.Points(
    pointsGeo,
    new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: pointsUniforms,
      transparent: true,
      depthWrite: false,
    }),
  )
  points.rotation.z = -0.25
  root.add(points)

  // --- Theme
  const applyTheme = () => {
    const dark = document.documentElement.classList.contains("dark")
    orbUniforms.uDark.value = dark ? 1 : 0
    pointsUniforms.uColor.value.set(dark ? "#ecebe6" : "#111111")
    pointsUniforms.uOpacity.value = dark ? 0.7 : 0.5
  }
  applyTheme()
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

  // --- Layout
  let baseY = 0
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // Keep the orb comfortably sized (and lifted clear of the copy) on portrait viewports
    root.scale.setScalar(THREE.MathUtils.clamp(camera.aspect * 0.72, 0.52, 1))
    baseY = camera.aspect < 1 ? 0.55 : 0.1
  }
  resize()
  new ResizeObserver(resize).observe(canvas)

  // --- Pointer
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, energy: 0 }
  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1
    const ny = (e.clientY / window.innerHeight) * 2 - 1
    pointer.energy = Math.min(pointer.energy + Math.hypot(nx - pointer.tx, ny - pointer.ty) * 1.2, 1)
    pointer.tx = nx
    pointer.ty = ny
  })

  // --- Scroll: orb drifts up, shrinks and gets more turbulent
  const scroll = { p: 0 }
  ScrollTrigger.create({
    trigger: canvas.parentElement,
    start: "top top",
    end: "bottom top",
    scrub: true,
    onUpdate: (self) => (scroll.p = self.progress),
  })

  // --- Loop
  const intro = { scale: reduced ? 1 : 0, amp: 0 }
  let visible = true
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas)

  const start = performance.now()
  const render = () => {
    const t = (performance.now() - start) / 1000
    pointer.x += (pointer.tx - pointer.x) * 0.05
    pointer.y += (pointer.ty - pointer.y) * 0.05
    pointer.energy *= 0.95

    orbUniforms.uTime.value = t
    pointsUniforms.uTime.value = t
    orbUniforms.uAmp.value = 0.18 + pointer.energy * 0.2 + scroll.p * 0.3 + intro.amp

    orb.rotation.y = t * 0.08 + pointer.x * 0.5
    orb.rotation.x = pointer.y * 0.35
    points.rotation.y = t * 0.03 + pointer.x * 0.15
    points.rotation.x = pointer.y * 0.08

    orb.scale.setScalar(intro.scale * (1 - scroll.p * 0.35))
    root.position.y = baseY + scroll.p * 1.4
    renderer.render(scene, camera)
  }

  if (reduced) {
    render()
  } else {
    gsap.ticker.add(() => {
      if (visible && !document.hidden) render()
    })
  }

  return {
    setIntro: () =>
      gsap
        .timeline()
        .fromTo(intro, { scale: 0 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0)
        .fromTo(intro, { amp: 0.9 }, { amp: 0, duration: 2.6, ease: "power3.out" }, 0)
        .fromTo(pointsUniforms.uOpacity, { value: 0 }, { value: pointsUniforms.uOpacity.value, duration: 2, ease: "power2.out" }, 0.3),
  }
}
