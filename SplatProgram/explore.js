'use strict';

// Both renderings are precomputed for each camera. Never display mismatched poses.
const stageCache = new Map();
function decoded(src, priority = 'auto') {
  if (!stageCache.has(src)) {
    const image = new Image();
    image.fetchPriority = priority;
    image.src = src;
    const task = image.decode().then(() => image).catch(error => {
      stageCache.delete(src);
      throw error;
    });
    stageCache.set(src, task);
  }
  return stageCache.get(src);
}

function bindWipe(figure) {
  const stage = figure.querySelector('.wipe-stage');
  const input = stage.querySelector('input');
  const update = () => {
    stage.style.setProperty('--position', input.value + '%');
    input.setAttribute('aria-valuetext', input.value + ' percent of the left view');
  };
  input.addEventListener('input', update);
  update();
}
document.querySelectorAll('.wipe').forEach(bindWipe);

function controls() {
  const angle = document.querySelector('#angle');
  const readout = document.querySelector('#degrees');
  const hint = document.querySelector('#tilt-help');
  const images = [...document.querySelectorAll('#views img')];
  const buttons = [...document.querySelectorAll('[data-angle]')];
  let shown = 52;
  let pending = 0;
  let timer;
  const files = a => ['cards', 'gs'].map(type => 'assets/turn/' + type + a + '.webp');
  const message = 'Drag to raise the camera. Both images use the same pose at each of 29 elevations.';
  hint.textContent = message;
  function preload(a) {
    if (navigator.connection?.saveData) return;
    [a - 2, a + 2].filter(x => x >= 12 && x <= 68).forEach(x => {
      files(x).forEach(src => decoded(src, 'low').catch(() => {}));
    });
  }
  async function go(a) {
    const ticket = ++pending;
    clearTimeout(timer);
    angle.value = String(a);
    angle.setAttribute('aria-valuetext', a + ' degrees');
    if (a === shown) {
      hint.textContent = message;
      return;
    }
    hint.textContent = 'Loading both views at ' + a + '°…';
    try {
      const pair = await Promise.all(files(a).map(src => decoded(src, 'high')));
      if (ticket !== pending) return;
      pair.forEach((im, i) => {
        images[i].src = im.src;
        images[i].alt = (i ? 'Gaussian display and generated lily' : 'Textured mesh and fixed flower card') + ' at ' + a + ' degrees.';
      });
      shown = a;
      readout.value = a + '°';
      buttons.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.angle) === a));
      hint.textContent = message;
      timer = setTimeout(() => preload(a), 320);
    } catch {
      if (ticket !== pending) return;
      angle.value = String(shown);
      angle.setAttribute('aria-valuetext', shown + ' degrees');
      hint.textContent = 'The pair could not load. The last complete view is still shown. Select an angle to retry.';
    }
  }
  angle.addEventListener('input', () => go(Number(angle.value)));
  buttons.forEach(b => b.addEventListener('click', () => go(Number(b.dataset.angle))));
  document.querySelector('.tilt-controls').hidden = false;
  angle.setAttribute('aria-valuetext', '52 degrees');
}
controls();

function compareParts() {
  const modes = document.querySelector('.modes');
  const buttons = [...modes.querySelectorAll('button')];
  const wipe = document.querySelector('#shell');
  const stage = wipe.querySelector('.wipe-stage');
  const pair = [wipe.querySelector('.wipe-before'), wipe.querySelector('.wipe-after')];
  const left = wipe.querySelector('figcaption span');
  const hint = wipe.querySelector('.hint');
  const options = {
    label: ['meshlabel', 'label', 'Textured mesh', 'the nameplate'],
    shell: ['mesh', 'base', 'Textured mesh', 'the display without the lily or garden'],
    all: ['cards', 'wide', 'Mesh + image cards', 'the complete scene']
  };
  let request = 0;
  modes.hidden = false;
  buttons.forEach(button => button.addEventListener('click', async () => {
    const [a, b, title, subject] = options[button.dataset.scene];
    const token = ++request;
    stage.setAttribute('aria-busy','true');
    hint.textContent = 'Loading both views…';
    try {
      const frames = await Promise.all([a,b].map(n => decoded('assets/' + n + '.webp')));
      if (request !== token) return;
      pair.forEach((node,i) => {
        node.src = frames[i].src;
        node.alt = (i ? 'Gaussian rendering of ' : 'Triangle rendering of ') + subject + '.';
      });
      left.textContent = title;
      hint.textContent = 'Drag the divider';
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    } catch {
      if (request === token) hint.textContent = 'Load failed. Try again.';
    } finally {
      if (request === token) stage.removeAttribute('aria-busy');
    }
  }));
}
compareParts();

const copy = document.querySelector('#copy');
if (navigator.clipboard && copy) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const entry = document.querySelector('#bibtex');
    try {
      await navigator.clipboard.writeText(entry.textContent);
      copy.textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(entry);
      copy.textContent = 'Selected. Copy with your keyboard.';
    }
    setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2000);
  });
}

function inspectArchitecture(){
  const panel=document.getElementById('architecture');
  if(!panel)return;
  const controls=document.getElementById('architecture-controls');
  const select=document.getElementById('architecture-source');
  const buttons=[...controls.querySelectorAll('[data-part]')];
  const stage=panel.querySelector('.wipe-stage');
  const images=['before','after'].map(side=>stage.querySelector('.wipe-'+side));
  const status=panel.querySelector('.hint');
  const parts={exterior:[940,528,'House 17 in view 14'],facade:[500,372,'Brickwork and panes in view 14'],roof:[524,300,'Dormers in view 5']};
  let active='facade',left='mesh',want='facade',request=0;
  async function loadPart(part,method){
    let id=++request;
    want=part;
    stage.setAttribute('aria-busy','true');
    status.textContent='Loading…';
    try{
      const pair=await Promise.all([method,'ranked'].map(m=>decoded('assets/ablation/'+part+'-'+m+'.webp','high')));
      if(id!==request)return;
      const [w,h,desc]=parts[part];
      if(pair.some(im=>im.naturalWidth!==w||im.naturalHeight!==h))throw Error('Mismatched view');
      const title=select.options[select.selectedIndex].textContent;
      images.forEach((im,i)=>{
        im.src=pair[i].src;
        im.setAttribute('width',w);
        im.setAttribute('height',h);
        im.alt=desc+' · '+(i?'SplatProgram':title);
      });
      panel.querySelector('figcaption span').textContent=title;
      buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.part===part));
      status.textContent='Drag the divider';
      left=method;
      active=part;
    }catch{
      if(id===request){
        status.textContent='Could not load pair. Try again.';
        select.value=left;
        want=active;
      }
    }finally{
      if(id===request)stage.removeAttribute('aria-busy');
    }
  }
  controls.hidden=false;
  buttons.forEach(b=>b.addEventListener('click',()=>loadPart(b.dataset.part,select.value)));
  select.addEventListener('change',()=>loadPart(want,select.value));
}
inspectArchitecture();

function houseViews(){
  const ui=document.querySelector('.house-choices');
  if(!ui)return;
  const link=document.getElementById('enlarge');
  const img=link.querySelector('img');
  const btn=[...ui.querySelectorAll('button')];
  const check=document.getElementById('show-site');
  const caption=document.getElementById('context-note');
  const opt={
    14:{withSite:['match14-832','match14-1280','match14'],plain:['house-mobile','house-medium','house'],desc:'An oblique view of House 17 with a blue door and two clipped conifers.'},
    5:{withSite:['match5-832','match5-1280','match5'],plain:['house-front'],desc:'The front of House 17 and the two dormers above the left wing.'}
  };
  const path=n=>'assets/'+n+'.webp';
  let current='14',requested='14',added=true,serial=0;
  async function set(pose,include){
    const token=++serial;
    requested=pose;
    link.setAttribute('aria-busy','true');
    const choice=opt[pose][include?'withSite':'plain'];
    const targetWidth=img.clientWidth*(window.devicePixelRatio||1);
    const index=choice.length===1?0:targetWidth<=832?0:targetWidth<=1280?1:2;
    const full=path(choice[choice.length-1]);
    try{
      await decoded(path(choice[index]),'high');
      if(serial!==token)return;
      if(choice.length===1)img.removeAttribute('srcset');
      else img.srcset=choice.map((n,i)=>path(n)+' '+[832,1280,2160][i]+'w').join(', ');
      img.src=path(choice[index]);
      img.alt=opt[pose].desc+(include?' Sharp3D supplies nearby vegetation.':' The original landscape is visible.');
      link.href=full;
      current=pose;
      added=include;
      check.checked=include;
      btn.forEach(b=>b.setAttribute('aria-pressed',b.dataset.pose===pose));
      caption.textContent=include?'We add grass and trees reconstructed by Sharp3D from the photograph at view '+pose+'.':'View '+pose+' shows the same building with the original modeled garden.';
    }catch{
      if(serial!==token)return;
      requested=current;
      check.checked=added;
      caption.textContent='This view could not load. The previous rendering is still shown.';
    }finally{if(serial===token)link.removeAttribute('aria-busy');}
  }
  ui.hidden=false;
  check.checked=true;
  check.addEventListener('change',()=>set(requested,check.checked));
  btn.forEach(b=>b.addEventListener('click',()=>set(b.dataset.pose,check.checked)));
}
houseViews();
