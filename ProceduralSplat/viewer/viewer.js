import { house, scenes, sceneName } from './model.js?v=golden-1';

const key = new URLSearchParams(location.search).get('scene');
const sceneInfo = scenes.get(key === 'living-room' ? 'golden-hour' : key) ?? house;
const { label, preview, full, views, start, poster, alt, bounds, viewBounds } = sceneInfo;
const indoors = Boolean(bounds);

const $ = id => document.getElementById(id);
const megabytes = n => (n / 1e6).toFixed(1) + ' MB';
const prompt = preview.bytes ? 'SPZ preview · ' + megabytes(preview.bytes) : 'SPZ preview';
const pause = () => new Promise(resolve => requestAnimationFrame(resolve));
const show = (id, visible) => { $(id).hidden = !visible; };
const say = text => { $('status').textContent = text; };
const wake = () => $('surface').firstChild?.focus({ preventScroll: true });

document.title = label + ' in 3D · ProceduralSplat';
$('poster').src = poster;
$('poster').alt = alt;
if (!$('load').hasAttribute('data-coming-soon')) {
  $('full').href = full.url + '?download=true';
  $('backup').href = preview.url + '?download=true';
}
$('load').disabled = false;
say(prompt);

// Load only on request. Keep the page poster and links usable without WebGL.
async function fetchPreview(signal) {
  const response = await fetch(preview.url, { signal });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const total = Number(response.headers.get('Content-Length')) || preview.bytes;
  if (!response.body) return new Uint8Array(await response.arrayBuffer());
  const chunks = [];
  const reader = response.body.getReader();
  let received = 0;
  let nextReport = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    if (performance.now() < nextReport) continue;
    nextReport = performance.now() + 120;
    if (total) {
      $('loading').querySelector('progress').value = received / total;
      say(megabytes(received) + ' of ' + megabytes(total));
    } else {
      say('Loading · ' + megabytes(received));
    }
  }
  const bytes = new Uint8Array(received);
  let cursor = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, cursor);
    cursor += chunk.length;
  }
  return bytes;
}

function showError(message) {
  show('panel', false);
  show('cover', true);
  show('loading', false);
  show('load', true);
  show('backup', true);
  $('load').querySelector('span').textContent = 'Try again';
  say(message);
}

$('load').onclick = async () => {
  if ($('load').hasAttribute('data-coming-soon')) {
    say('Coming soon');
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', label + ' scene. Drag to orbit, scroll to zoom, right-drag to pan.');
  const context = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!context || !context.getExtension('EXT_color_buffer_float')) {
    showError('This browser needs WebGL 2 with floating-point textures.');
    return;
  }
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort('timeout'), 180000);
  $('cancel').onclick = () => request.abort('cancel');
  $('loading').querySelector('progress').removeAttribute('value');
  show('load', false);
  show('backup', false);
  show('loading', true);
  say('Loading ' + sceneName(sceneInfo) + '…');
  const failed = 'Unable to open the 3D preview.';
  let dispose;
  let stage = 'loading';
  try {
    const [lib, fileBytes] = await Promise.all([
      import('./engine.js'), fetchPreview(request.signal)
    ]);
    request.signal.throwIfAborted();
    clearTimeout(timeout);
    stage = 'rendering';
    say('Preparing the scene…');
    $('loading').querySelector('progress').value = 1;
    await pause();
    const model = new lib.SplatMesh({ fileBytes, fileType: lib.SplatFileType.SPZ, raycastable: false });
    dispose = () => model.dispose();
    await model.initialized;
    request.signal.throwIfAborted();
    if (!model.numSplats) throw new Error('Empty model');
    $('surface').replaceChildren(canvas);
    const app = createViewer(lib, canvas, context, model);
    dispose = app.dispose;
    await app.start();
    request.signal.throwIfAborted();
    show('cover', false);
    show('panel', true);
    wake();
    const release = () => {
      $('close').onclick = null;
      canvas.removeEventListener('webglcontextlost', lost);
      app.dispose();
      help(false);
      show('panel', false);
      show('cover', true);
    };
    const lost = () => {
      release();
      showError('The graphics context was lost. Reload the preview to continue.');
    };
    canvas.addEventListener('webglcontextlost', lost);
    $('close').onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      release();
      context.getExtension('WEBGL_lose_context')?.loseContext();
      show('load', true);
      show('loading', false);
      $('load').querySelector('span').textContent = 'Explore in 3D';
      say(prompt);
      $('load').focus({ preventScroll: true });
    };
  } catch (error) {
    const reason = request.signal.reason;
    request.abort();
    dispose?.();
    canvas.remove();
    context.getExtension('WEBGL_lose_context')?.loseContext();
    if (reason === 'cancel') {
      show('loading', false);
      show('load', true);
      say(prompt);
    } else {
      console.warn('3D preview:', error);
      showError(reason === 'timeout' ? 'The download timed out.' :
        stage === 'loading' ? 'Could not download the preview. Check your connection.' : failed);
    }
  } finally {
    clearTimeout(timeout);
    $('cancel').onclick = null;
  }
};

function createViewer(lib, canvas, context, model) {
  const { WebGLRenderer, Scene, PerspectiveCamera, Vector3, Spherical, MathUtils, OrbitControls, SparkRenderer } = lib;
  const renderer = new WebGLRenderer({ canvas, context, antialias: false });
  renderer.setClearColor(indoors ? 0xe6ded2 : 0x98c7e4);
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 16 / 9, 0.04, 400);
  const controls = new OrbitControls(camera, canvas);
  controls.rotateSpeed = indoors ? 0.31 : 0.48;
  controls.minDistance = indoors ? 0.18 : 0.55;
  controls.maxDistance = indoors ? 7 : 62;
  controls.maxPolarAngle = Math.PI * (indoors ? 0.78 : 0.55);
  controls.minPolarAngle = indoors ? Math.PI * 0.21 : 0.035;
  // Interior bounds in Studio world space, inset from the plaster and window.
  const roomMin = new Vector3(), roomMax = new Vector3();
  function constrainRoom() {
    if (!indoors) return;
    camera.position.clamp(roomMin, roomMax);
    controls.target.clamp(roomMin, roomMax);
    camera.lookAt(controls.target);
  }
  const spark = new SparkRenderer({ renderer, onDirty: schedule, preBlurAmount: 0.22, blurAmount: 0.08 });
  scene.add(model, spark);
  let frame = 0;
  let active = false;
  let hfov, vertical = false;
  let transition;
  const spherical = () => new Spherical().setFromVector3(camera.position.clone().sub(controls.target));

  // Honor the vertical field of view of portrait cameras.
  function project() {
    const aspect = MathUtils.clamp(camera.aspect, MathUtils.clamp(camera.aspect * 1.22, 0.56, 1.12), 16 / 9);
    const fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(hfov) / 2) / aspect));
    camera.fov = indoors ? (vertical ? hfov : Math.min(90, fov)) : fov;
    camera.updateProjectionMatrix();
  }
  function resize() {
    const width = Math.max(1, innerWidth), height = Math.max(1, innerHeight);
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2800000 / (width * height)));
    renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false);
    camera.aspect = width / height;
    project();
    schedule();
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    transition?.(now);
    renderer.render(scene, camera);
  }
  function choose(name, animate = true) {
    const [eye, aim, lens, axis] = views[name];
    if (indoors) {
      const [min, max] = viewBounds?.[name] ?? bounds;
      roomMin.fromArray(min);
      roomMax.fromArray(max);
    }
    const target = new Vector3(...aim);
    const dst = new Spherical().setFromVector3(new Vector3(...eye).sub(target));
    const src = spherical();
    const from = controls.target.clone();
    const lens0 = hfov ?? lens;
    const turn = MathUtils.euclideanModulo(dst.theta - src.theta + Math.PI, 2 * Math.PI) - Math.PI;
    const begin = performance.now();
    // Cut between interior cameras. An orbit from the balcony would pass through walls.
    const duration = !indoors && animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 450 + Math.abs(turn)*185 : 0;
    vertical = axis === 'vertical';
    $('compact').value = name;
    for (const b of $('presets').children) b.setAttribute('aria-pressed', String(b.textContent === name));
    transition = now => {
      const t = duration ? MathUtils.clamp((now - begin) / duration, 0, 1) : 1;
      const k = t * t * (3 - 2 * t);
      // Follow an arc around the house and lift away from close-up views.
      const lift = 5 * Math.abs(turn) * k * (1-k);
      controls.target.lerpVectors(from, target, k);
      camera.position.setFromSphericalCoords(
        MathUtils.lerp(src.radius, dst.radius, k) + 2.6 * lift,
        MathUtils.lerp(src.phi, dst.phi, k), src.theta + turn * k
      ).add(controls.target);
      camera.position.y += lift;
      hfov = MathUtils.lerp(lens0, lens, k);
      project();
      controls.update();
      constrainRoom();
      if (t === 1) transition = null;
      schedule();
    };
    transition(begin);
  }
  function interrupt() {
    transition = null;
    help(false);
  }
  function zoom(factor) {
    interrupt();
    camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
    controls.update();
  }
  function keyboard(event) {
    const { key } = event;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (key.startsWith('Arrow')) {
      interrupt();
      const dx = Number(key === 'ArrowLeft') - Number(key === 'ArrowRight');
      const dy = Number(key === 'ArrowUp') - Number(key === 'ArrowDown');
      const s = spherical();
      if (event.shiftKey) {
        const delta = new Vector3(-dx, dy, 0).applyQuaternion(camera.quaternion).multiplyScalar(s.radius * 0.035);
        camera.position.add(delta);
        controls.target.add(delta);
      } else {
        s.theta += dx * 0.08;
        s.phi -= dy * 0.06;
        camera.position.setFromSpherical(s).add(controls.target);
      }
      controls.update();
    } else if (key === '+' || key === '=') zoom(0.87);
    else if (key === '-') zoom(1 / 0.87);
    else if (key === 'Home') choose(start);
    else if (key === 'Escape') help(false);
    else return;
    event.preventDefault();
  }
  return {
    async start() {
      choose(start, false);
      resize();
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      await spark.update({ scene, camera });
      renderer.render(scene, camera);
      if (context.isContextLost()) throw new Error('WebGL context lost');
      if (indoors) controls.addEventListener('change', constrainRoom);
      controls.addEventListener('change', schedule);
      controls.addEventListener('start', interrupt);
      canvas.addEventListener('keydown', keyboard);
      window.addEventListener('resize', resize);
      for (const b of $('presets').children) b.onclick = () => choose(b.textContent);
      $('compact').onchange = event => choose(event.target.value);
      $('reset').onclick = () => choose(start);
      $('in').onclick = () => zoom(0.82);
      $('out').onclick = () => zoom(1 / 0.82);
      active = true;
      schedule();
    },
    dispose() {
      active = false;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      for (const b of $('presets').children) b.onclick = null;
      $('compact').onchange = $('reset').onclick = $('in').onclick = $('out').onclick = null;
      controls.removeEventListener('change', constrainRoom);
      controls.dispose();
      spark.dispose();
      model.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}

function help(open) {
  show('guide', open);
  $('help').setAttribute('aria-expanded', String(open));
}
$('help').onclick = () => help($('guide').hidden);
for (const name of Object.keys(views)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  $('presets').append(button);
  $('compact').add(new Option(name, name));
}

const expand = $('expand');
function fullscreenLabel() {
  const isWide = Boolean(document.fullscreenElement);
  expand.title = isWide ? 'Exit full screen' : document.fullscreenEnabled ? 'Enter full screen' : 'Open in a new tab';
  expand.setAttribute('aria-label', expand.title);
  expand.querySelector('path').setAttribute('d', isWide
    ? 'M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4'
    : 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6');
}
fullscreenLabel();
document.addEventListener('fullscreenchange', fullscreenLabel);
expand.onclick = async () => {
  if (!document.fullscreenEnabled) return window.open(location.href, '_blank', 'noopener');
  if (document.fullscreenElement) await document.exitFullscreen();
  else {
    try { await document.documentElement.requestFullscreen(); }
    catch { window.open(location.href, '_blank', 'noopener'); }
  }
};
