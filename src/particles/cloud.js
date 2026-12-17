// ============================================================
//  NUAGE DE PARTICULES (Three.js)
//  Un seul nuage pour tout le site. Il passe d'une forme « départ »
//  à une forme « arrivée » selon `progress` (0 à 1), piloté par le
//  scroll. Pendant le trajet, chaque point s'écarte puis revient :
//  c'est la dispersion entre deux formes.
// ============================================================

import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  Points,
  Color,
  AdditiveBlending,
} from 'three';

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aRand; // xyz : direction de dispersion, w : décalage propre au point

  uniform float uProgress;
  uniform float uIntro;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uScatter;
  // Chute (socle) : 1 quand la forme d'arrivée doit se remplir par le bas.
  uniform float uFall;
  uniform float uFallY0;   // bas de la forme d'arrivée
  uniform float uFallH;    // hauteur de la forme d'arrivée
  uniform float uFallDrop; // hauteur de chute
  // Poussière : 1 quand la forme de départ / d'arrivée est la poussière
  // de fond (points éparpillés sur tout l'écran, loin derrière le texte).
  uniform float uDustFrom;
  uniform float uDustTo;

  varying float vMix;
  varying float vAlpha;

  void main() {
    // Chaque point part avec un léger retard : la forme se défait par vagues.
    // En chute, l'ordre suit la hauteur d'arrivée : le bas se remplit d'abord.
    float fromBottom = clamp((aTo.y - uFallY0) / uFallH, 0.0, 1.0);
    float order = mix(aRand.w, fromBottom * 0.8 + aRand.w * 0.2, uFall);
    float delay = order * 0.35;
    float t = clamp((uProgress - delay) / 0.65, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);

    // En chute, les points arrivent d'au-dessus de leur place.
    vec3 target = aTo + vec3(0.0, uFall * (1.0 - t) * uFallDrop, 0.0);
    vec3 p = mix(aFrom, target, t);
    p += aRand.xyz * sin(3.14159 * t) * uScatter * (1.0 - 0.75 * uFall);

    // Arrivée au chargement : les points viennent de loin et se posent.
    float it = clamp((uIntro - aRand.w * 0.45) / 0.55, 0.0, 1.0);
    it = 1.0 - pow(1.0 - it, 3.0);
    p = mix(aRand.xyz * 3.2, p, it);

    // Respiration très légère pour que la forme reste vivante.
    p.x += sin(uTime * 0.7 + aRand.w * 40.0) * 0.004;
    p.y += cos(uTime * 0.6 + aRand.w * 31.0) * 0.004;

    // En poussière, les points dérivent lentement : le fond vit.
    float dust = mix(uDustFrom, uDustTo, t);
    p.x += sin(uTime * 0.13 + aRand.w * 60.0) * 0.18 * dust;
    p.y += cos(uTime * 0.11 + aRand.w * 47.0) * 0.12 * dust;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.55 + aRand.w * 0.9) / -mv.z;

    vMix = t;
    // La poussière est discrète : elle ne gêne jamais la lecture.
    vAlpha = it * mix(1.0, 0.32, dust);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorFrom;
  uniform vec3 uColorTo;
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(mix(uColorFrom, uColorTo, vMix), a * vAlpha * 0.85);
  }
`;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{count:number, reduced:boolean}} options
 */
export function createCloud(canvas, { count, reduced }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, count > 8000 ? 2 : 1.5);
  renderer.setPixelRatio(pixelRatio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 4;

  const geometry = new BufferGeometry();
  const aFrom = new BufferAttribute(new Float32Array(count * 3), 3);
  const aTo = new BufferAttribute(new Float32Array(count * 3), 3);
  const aRand = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    // Direction aléatoire sur une sphère, plus un décalage 0..1.
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = 0.3 + Math.random() * 0.7;
    aRand[i * 4] = s * Math.cos(th) * r;
    aRand[i * 4 + 1] = s * Math.sin(th) * r;
    aRand[i * 4 + 2] = u * r;
    aRand[i * 4 + 3] = Math.random();
  }
  geometry.setAttribute('position', aFrom); // requis par Three.js
  geometry.setAttribute('aFrom', aFrom);
  geometry.setAttribute('aTo', aTo);
  geometry.setAttribute('aRand', new BufferAttribute(aRand, 4));

  const css = getComputedStyle(document.documentElement);
  const uniforms = {
    uProgress: { value: 0 },
    uIntro: { value: reduced ? 1 : 0 },
    uTime: { value: 0 },
    uSize: { value: count > 8000 ? 9 : 7 },
    uPixelRatio: { value: pixelRatio },
    uScatter: { value: 0.55 },
    uFall: { value: 0 },
    uFallY0: { value: 0 },
    uFallH: { value: 1 },
    uFallDrop: { value: 1 },
    uDustFrom: { value: 0 },
    uDustTo: { value: 0 },
    uColorFrom: { value: new Color(css.getPropertyValue('--violet').trim() || '#8E6BFF') },
    uColorTo: { value: new Color(css.getPropertyValue('--rose').trim() || '#FF4FB8') },
  };

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // --- Séquence de formes et mise en page --------------------------
  // `sequence` : liste ordonnée de formes { points, aspect, kind, color }.
  // `seek(s)` place le nuage entre la forme floor(s) et la suivante.
  let sequence = [];
  let layout = () => ({ x: 0, y: 0, h: 0.5 });
  let segment = -1;
  const view = { w: 1, h: 1 };
  const colorOf = (name) => css.getPropertyValue(`--${name}`).trim() || '#8E6BFF';

  // Place une forme normalisée dans l'écran (x, y et h en fraction de la vue).
  function place(attr, baseShape, box) {
    // Une forme peut avoir des variantes (ex. socle en ligne ou en 2 × 2),
    // choisies par la mise en page selon l'écran.
    const shape = (box.variant && baseShape.variants?.[box.variant]) || baseShape;
    const arr = attr.array;
    const src = shape.points;
    // Poussière : tout l'écran, en profondeur. Plus un point est loin,
    // plus on l'écarte pour qu'il couvre quand même toute la vue.
    if (shape.kind === 'dust') {
      for (let i = 0; i < arr.length; i += 3) {
        const z = src[i + 2];
        const k = (camera.position.z - z) / camera.position.z;
        arr[i] = src[i] * view.w * 1.15 * k;
        arr[i + 1] = src[i + 1] * view.h * 1.15 * k;
        arr[i + 2] = z;
      }
      attr.needsUpdate = true;
      return { bottom: -view.h / 2, height: view.h };
    }
    // La forme ne doit déborder ni en hauteur ni en largeur.
    const maxW = box.w ?? 0.9;
    const height = Math.min(box.h * view.h, (maxW * view.w) / shape.aspect);
    const cx = box.x * view.w;
    const cy = box.y * view.h;
    // Le portrait est décalé sur le côté : on le tourne vers la caméra
    // pour qu'il regarde bien de face, et non de biais.
    const D = camera.position.z;
    const ry = shape.kind === 'portrait' ? Math.atan2(-cx, D) : 0;
    const rx = shape.kind === 'portrait' ? Math.atan2(cy, D) : 0;
    const [cY, sY, cX, sX] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)];
    for (let i = 0; i < arr.length; i += 3) {
      const lx = src[i] * height;
      const ly = src[i + 1] * height;
      const lz = src[i + 2] * height;
      // Rotation autour de x, puis de y.
      const y1 = ly * cX - lz * sX;
      const z1 = ly * sX + lz * cX;
      arr[i] = lx * cY + z1 * sY + cx;
      arr[i + 1] = y1 + cy;
      arr[i + 2] = -lx * sY + z1 * cY;
    }
    attr.needsUpdate = true;
    return { bottom: box.y * view.h - height / 2, height };
  }

  // Charge le couple de formes (i, i + 1) dans les attributs du GPU.
  function loadSegment(i) {
    segment = i;
    const aspect = view.w / view.h;
    const a = sequence[i];
    const b = sequence[i + 1] ?? a;
    place(aFrom, a, layout(a, aspect));
    const placed = place(aTo, b, layout(b, aspect));
    // Le socle se forme par chute : les blocs se remplissent par le bas.
    const fall = b.kind === 'socle' && b !== a;
    uniforms.uFall.value = fall ? 1 : 0;
    uniforms.uFallY0.value = placed.bottom;
    uniforms.uFallH.value = placed.height;
    uniforms.uFallDrop.value = view.h * 0.55;
    uniforms.uDustFrom.value = a.kind === 'dust' ? 1 : 0;
    uniforms.uDustTo.value = b.kind === 'dust' ? 1 : 0;
    uniforms.uColorFrom.value.set(colorOf(a.color));
    uniforms.uColorTo.value.set(colorOf(b.color));
  }

  function relayout() {
    if (sequence.length && segment >= 0) loadSegment(segment);
  }

  // --- Formes accrochées à la page --------------------------------
  // Une forme peut suivre un élément de la page (`anchor` : elle est
  // centrée sur lui ; `followTop` : elle remonte avec lui). Le nuage
  // défile alors avec le texte au lieu de rester fixe derrière lui.
  function anchorOffset(shape) {
    if (shape?.anchor) {
      const r = shape.anchor.getBoundingClientRect();
      if (!r.width) return null;
      return {
        x: ((r.left + r.width / 2) / window.innerWidth - 0.5) * view.w,
        y: (0.5 - (r.top + r.height / 2) / window.innerHeight) * view.h,
      };
    }
    if (shape?.followTop) {
      const r = shape.followTop.getBoundingClientRect();
      return { x: 0, y: (-r.top / window.innerHeight) * view.h };
    }
    return null;
  }
  // Mélange des deux décalages selon l'avancement : une forme qui
  // part en poussière se détache peu à peu de son élément.
  function follow() {
    if (segment < 0) return;
    const t = uniforms.uProgress.value;
    const a = anchorOffset(sequence[segment]);
    const b = anchorOffset(sequence[segment + 1]);
    let x = 0;
    let y = 0;
    if (a) {
      x += a.x * (1 - t);
      y += a.y * (1 - t);
    }
    if (b) {
      x += b.x * t;
      y += b.y * t;
    }
    points.position.set(x, y, 0);
  }

  function seek(s) {
    if (sequence.length < 2) return;
    const max = sequence.length - 1;
    const clamped = Math.min(Math.max(s, 0), max);
    const i = Math.min(Math.floor(clamped), max - 1);
    if (i !== segment) loadSegment(i);
    uniforms.uProgress.value = clamped - i;
    if (reduced) {
      follow();
      render();
    }
  }
  // Animations réduites : pas de boucle, on suit la page à chaque scroll.
  if (reduced) {
    window.addEventListener(
      'scroll',
      () => {
        follow();
        render();
      },
      { passive: true },
    );
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Taille du monde visible à z = 0.
    view.h = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    view.w = view.h * camera.aspect;
    relayout();
    render();
  }

  // --- Interaction : parallaxe douce au pointeur (souris uniquement) ---
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      tilt.tx = (e.clientX / window.innerWidth - 0.5) * 0.25;
      tilt.ty = (e.clientY / window.innerHeight - 0.5) * 0.12;
    });
  }

  function render() {
    renderer.render(scene, camera);
  }

  // Le rendu tourne seulement si l'onglet est visible ET si le nuage
  // n'est pas recouvert par une section à fond plein (`active`).
  let running = false;
  let started = false;
  let active = true;
  let last = performance.now();
  function updateRunning() {
    const should = started && active && !document.hidden && !reduced;
    if (should && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    } else if (!should) {
      running = false;
    }
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    uniforms.uTime.value += dt;
    tilt.x += (tilt.tx - tilt.x) * 0.05;
    tilt.y += (tilt.ty - tilt.y) * 0.05;
    points.rotation.y = tilt.x;
    points.rotation.x = tilt.y;
    follow();
    render();
    requestAnimationFrame(frame);
  }

  // Le rendu s'arrête quand l'onglet est caché, pour la batterie.
  document.addEventListener('visibilitychange', updateRunning);

  window.addEventListener('resize', resize);
  resize();

  return {
    uniforms,
    /**
     * @param {Array} shapes formes dans l'ordre du scroll
     * @param {(shape, aspect:number) => {x:number,y:number,h:number,w?:number}} layoutFn
     *        boîte de chaque forme, en fraction de la vue
     */
    setSequence(shapes, layoutFn) {
      sequence = shapes;
      layout = layoutFn;
      segment = -1;
      seek(0);
      render();
    },
    /** Position dans la séquence : 0 = première forme, 1 = deuxième, etc. */
    seek,
    render,
    /** Inspection en développement : état du nuage. */
    debug() {
      const xs = aFrom.array.filter((_, i) => i % 3 === 0);
      return { segment, running, active, view: { ...view }, minX: Math.min(...xs), maxX: Math.max(...xs) };
    },
    /** false quand une section à fond plein recouvre tout le nuage. */
    setActive(value) {
      active = value;
      updateRunning();
    },
    start() {
      started = true;
      if (reduced) return render();
      updateRunning();
    },
  };
}
