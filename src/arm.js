// Orthographic point study. Model units follow the drawing, with +z toward the viewer.
const canvas = document.querySelector('#arm');
const ctx = canvas.getContext('2d');
const { sin, cos, hypot, PI, random } = Math;
const tau = PI * 2;
const steel = 0, carbon = 1, signal = 2;
const points = [];
let joint = 0;

function dot(x, y, z, nx, ny, nz, material) {
  points.push(x, y, z, nx, ny, nz, material, random(), joint);
}

// Sample a turned part along a succession of (distance, radius) pairs.
function lathe([x, y, z], axis, profile, material) {
  const [dx, dy, dz] = axis.map(v => v / hypot(...axis));
  const [ux, uy] = dz ? [1, 0] : [-dy, dx];
  for (let i = 2; i < profile.length; i += 2) {
    const a = profile[i - 2], r = profile[i - 1];
    const length = profile[i] - a, dr = profile[i + 1] - r;
    const slant = hypot(length, dr);
    const count = PI * (2 * r + dr) * slant * 0.53;
    for (let k = 0; k < count; k++) {
      const t = random(), angle = random() * tau;
      const radius = r + dr * t, d = a + t * length;
      if (random() * Math.max(r, r + dr) > radius) continue;
      const vx = ux * cos(angle), vy = uy * cos(angle) + dz * sin(angle), vz = dz ? 0 : sin(angle);
      dot(x + d * dx + radius * vx, y + d * dy + radius * vy, z + d * dz + radius * vz,
        (length * vx - dr * dx) / slant, (length * vy - dr * dy) / slant,
        (length * vz - dr * dz) / slant, material);
    }
  }
}

function box([x, y, z], w, h, depth, angle, material) {
  const sizes = [w, h, depth];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3, k = (i + 2) % 3;
    for (const side of [-1, 1]) {
      const n = [0, 0, 0], p = [0, 0, 0];
      n[i] = side;
      p[i] = side * sizes[i] / 2;
      for (let s = 0; s < sizes[j] * sizes[k] * 0.65; s++) {
        p[j] = (random() - 0.5) * sizes[j];
        p[k] = (random() - 0.5) * sizes[k];
        dot(x + p[0] * cos(angle) - p[1] * sin(angle), y + p[0] * sin(angle) + p[1] * cos(angle), z + p[2],
          n[0] * cos(angle) - n[1] * sin(angle), n[0] * sin(angle) + n[1] * cos(angle), n[2], material);
      }
    }
  }
}

const up = [0, -1, 0], forward = [0, 0, 1];
function bearing(center, r, depth) {
  const [x, y, z] = center;
  lathe(center, forward, [-depth, 0, -depth, r-6, -depth+6, r, depth-6, r, depth, r-6, depth, 0], steel);
  for (const side of [-1, 1]) {
    const face = [0, 0, side];
    lathe(center, face, [depth, r-7, depth+4, r-9, depth+4, r*.64], carbon);
    lathe(center, face, [depth+4, r*.66, depth+6, r*.63, depth+6, r*.50], signal);
    lathe(center, face, [depth+6, r*.52, depth+8, r*.49, depth+8, 0], carbon);
    for (let i = 0; i < 10; i++) {
      const a = i * tau / 10;
      lathe([x + cos(a)*r*.76, y + sin(a)*r*.76, z], face, [depth+4, 2, depth+6, 2, depth+6, 0], steel);
    }
  }
}

const base = [390, 447, 0], shoulder = [390, 340, 0], elbow = [473, 105, 0], wrist = [199, 157, 0];
lathe(base, up, [0, 84, 5, 87, 16, 87, 20, 84, 20, 0], carbon);
lathe(base, up, [20, 71, 37, 68, 45, 59, 45, 0], steel);
lathe(base, up, [45, 59, 52, 59, 52, 0], signal);
lathe(base, up, [52, 57, 67, 57, 70, 53, 70, 0], carbon);
lathe(base, up, [70, 55, 110, 53, 136, 35, 136, 0], steel);
for (let i = 0; i < 12; i++) {
  lathe([390 + cos(i*tau/12)*78, 427, sin(i*tau/12)*78], up, [0, 4, 5, 4, 5, 0], steel);
}
bearing(shoulder, 60, 55);
joint = 1;
const lower = [83, -235, 0];
lathe(shoulder, lower, [32, 49, 65, 50, 79, 45, 176, 39, 183, 41, 216, 41], steel);
lathe(shoulder, lower, [72, 48, 80, 46, 80, 0], carbon);
lathe(shoulder, lower, [166, 41, 181, 41, 181, 0], carbon);
lathe(shoulder, lower, [163, 41, 166, 41], signal);
bearing(elbow, 52, 48);
joint = 2;
const upper = [-274, 52, 0];
lathe(elbow, upper, [35, 40, 62, 41, 78, 36, 206, 29, 215, 33, 253, 33], steel);
lathe(elbow, upper, [57, 42, 63, 42, 63, 0], carbon);
lathe(elbow, upper, [196, 31, 212, 32, 212, 0], carbon);
lathe(elbow, upper, [191, 31, 196, 31], signal);
bearing(wrist, 41, 36);
joint = 3;
const tool = [-0.43, 0.903, 0];
lathe(wrist, tool, [25, 30, 55, 31, 60, 27, 60, 0], steel);
lathe(wrist, tool, [60, 28, 73, 28, 76, 25, 76, 0], carbon);
lathe(wrist, tool, [76, 23, 81, 23, 81, 0], signal);
lathe(wrist, tool, [81, 25, 91, 25, 91, 0], carbon);
box([155, 249, 0], 83, 27, 48, .444, carbon);
for (const side of [-1, 1]) {
  joint++;
  const x = 149 + side * 28, y = 262 + side * 13.3;
  box([x-9+side*6, y+19+side*3, 0], 14, 48, 27, .444-side*.31, steel);
  box([x-23+side*7, y+47+side*3, 0], 11, 33, 23, .444+side*.31, carbon);
  lathe([x, y, 0], forward, [10, 7, 16, 7, 16, 0], carbon);
}
joint = 6;
box([122, 318, 0], 50, 50, 50, .444, signal);

const cloud = new Float32Array(points);
points.length = 0;
const width = canvas.width, height = canvas.height;
const pixels = ctx.createImageData(width, height);
const buffer = new Uint32Array(pixels.data.buffer);
const depth = new Float32Array(buffer.length / 16);
const projected = new Float32Array(cloud.length / 9 * 5);
const palette = [
  [0xff1a1918, 0xff090909, 0xff00b976, 0xff007849, 0xff30dc9e],
  [0xfff7f5f5, 0xffffffff, 0xff00cc82, 0xff009054, 0xff55ffbf]
];

function ease(t) {
  t = Math.max(0, Math.min(1, t));
  return t*t*(3-2*t);
}

// Each link rotates in the plane of the arm about the previous link's endpoint.
function pose(reach) {
  const transforms = [[1, 0, 0, 0]];
  const angles = [-.32 * reach, -.39 * reach, -.444 * reach];
  for (const [i, [x, y]] of [shoulder, elbow, wrist].entries()) {
    const [c, s, dx, dy] = transforms[i];
    const nc = cos(angles[i]), ns = sin(angles[i]);
    transforms.push([nc, ns, dx + x*(c-nc) - y*(s-ns), dy + x*(s-ns) + y*(c-nc)]);
  }
  return transforms;
}

// Give every surface sample a permanent destination in the section title.
// Keeping the pairing stable lets a reverse scroll retrace the same paths.
const title = document.querySelector('#work span');
const destinations = new Uint32Array(cloud.length / 9);
const letteringWidth = 1080;
function sampleTitle() {
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const pen = mask.getContext('2d');
  pen.font = '600 260px "SF Pro Display", sans-serif';
  pen.letterSpacing = '-11px';
  const word = title.textContent;
  const metrics = pen.measureText(word);
  const scale = letteringWidth / metrics.width;
  pen.translate(width / 2, height / 2);
  pen.scale(scale, scale);
  pen.fillText(word, -metrics.width / 2, (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
  const maskData = pen.getImageData(0, 0, width, height).data;
  const inside = [];
  for (let i = 0; i < width*height; i++) {
    if (maskData[i*4 + 3] > 128) inside.push(i);
  }
  for (let i = 0; i < destinations.length; i++) {
    destinations[i] = inside[Math.floor(random()*inside.length)];
  }
}

const pickup = pose(1)[3];
function draw(yaw, pitch, phase, morph) {
  const colors = palette[Number(document.documentElement.dataset.theme === 'dark')];
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  const opening = motion.matches || paused ? 0 : (1 - ease(phase / .85)) * 300;
  const arc = 4*morph*(1-morph);
  const tolerance = 4 + 500*morph**8;
  const t = phase % 12;
  const reach = ease((t-1.6)/2) - ease((t-4.1)/2) + ease((t-7)/2) - ease((t-9.5)/2);
  const gap = 9 * (1 - ease((t-3.6)/.5) + ease((t-9)/.5));
  const transforms = pose(reach);
  const [wc, ws, wx, wy] = transforms[3];
  for (const side of [-1, 1]) {
    const angle = .444 * (1-reach);
    transforms.push([wc, ws, wx + side*gap*cos(angle), wy + side*gap*sin(angle)]);
  }
  transforms.push(t >= 4.1 && t <= 9 ? transforms[3] : pickup);
  let dx, dy, c, s, active = -1;
  let count = 0;
  // A coarse depth pass hides dots on surfaces behind the visible shell.
  depth.fill(-Infinity);
  buffer.fill(0);
  for (let i = 0; i < cloud.length; i += 9) {
    const part = cloud[i+8];
    if (active !== part) {
      active = part;
      [c, s, dx, dy] = transforms[part];
    }
    const nx = cloud[i+3]*c - cloud[i+4]*s;
    const ny = cloud[i+3]*s + cloud[i+4]*c;
    const nz = cloud[i+5];
    const face = (nz*cy - nx*sy)*cp - ny*sp;
    if (face < 0) continue;
    const x = cloud[i]*c - cloud[i+1]*s + dx - 300;
    const y = cloud[i]*s + cloud[i+1]*c + dy - 250;
    const z = cloud[i+2];
    const rz = z*cy - x*sy;
    const spread = opening * (cloud[i+7] - .5);
    const fromX = (300 + x*cy + z*sy + spread*ny)*2;
    const fromY = (250 + y*cp + rz*sp + spread*nx)*2;
    const dest = destinations[i/9];
    const u = Math.round(fromX + morph*(dest%width - fromX) + arc*ny*160);
    const v = Math.round(fromY + morph*(Math.floor(dest/width) - fromY) + arc*(nx*145 + z));
    if (u < 2 || u >= width-2 || v < 2 || v >= height-2) continue;
    const d = rz*cp - y*sp;
    const cell = (u >> 2) + (v >> 2) * (width / 4);
    if (d > depth[cell]) depth[cell] = d;
    const shade = .42 * (nx*cy + nz*sy) + .82 * ny - .34 * face;
    const material = morph > .85 ? (Math.abs(u-546) < 40 && v < 405 ? signal : carbon) : cloud[i+6];
    const ink = material === steel ? Math.max(.17, .58 + shade*.62) : 1 + shade*.15;
    if (cloud[i+7] > ink) continue;
    projected[count++] = u + v*width;
    projected[count++] = d;
    projected[count++] = cell;
    projected[count++] = material === signal ? (shade > .1 ? 3 : shade < -.7 ? 4 : 2) : material;
    projected[count++] = ink;
  }
  for (let j = 0; j < count; j += 5) {
    const idx = projected[j], cell = projected[j+2], material = projected[j+3];
    if (projected[j+1] + tolerance < depth[cell]) continue;
    const color = colors[material];
    buffer[idx] = buffer[idx+1] = buffer[idx+width] = buffer[idx+width+1] = color;
    if (projected[j+4] > .76 || material >= signal) {
      buffer[idx-1] = buffer[idx-width] = buffer[idx-width+1] = buffer[idx+width-1] = color;
      buffer[idx-width-1] = color;
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
let yaw = .34, pitch = .23, phase = 0, drag, frame, lastTime = 0;
const pause = document.querySelector('[data-pause]');
const reset = document.querySelector('[data-reset]');
const story = document.querySelector('.story');
story.classList.add('interactive');
const stage = story.querySelector('.stage');
const intro = story.querySelector('.intro');
const study = story.querySelector('.study');
const index = document.querySelector('#projects');
const mix = (a, b, weight) => a + (b-a)*weight;

let visible = false, paused = motion.matches;
let progress = 0, morph = 0, layoutDirty = true;
function compose() {
  const track = story.getBoundingClientRect();
  const panel = stage.getBoundingClientRect();
  const length = track.height - panel.height;
  progress = length > 0 ? Math.max(0, Math.min(1, (panel.top - track.top) / length)) : 0;
  morph = ease((progress - .29) / .34);

  const origin = study.getBoundingClientRect();
  const end = title.getBoundingClientRect();
  const center = ease(progress / .4);
  const land = ease((progress - .68) / .265);
  const fade = ease((progress - .947) / .012);
  const startX = origin.left + origin.width / 2;
  const startY = origin.top + origin.height / 2;
  const midX = panel.width / 2;
  const midY = panel.top + Math.min(innerHeight-panel.top, panel.height) * .45;
  const x = mix(mix(startX, midX, center), end.left + end.width / 2, land);
  const landingY = end.top + end.height / 2 - Math.max(0, length*(.945-progress));
  const y = mix(mix(startY, midY, center), landingY, land);
  const robotScale = Math.min(1.35, panel.height*.88 / origin.height);
  const wordScale = Math.min(innerWidth*.81, innerHeight*1.35) * width / letteringWidth / origin.width;
  const zoom = mix(mix(1, robotScale, center), wordScale, morph);
  const scale = mix(zoom, end.width * width / letteringWidth / origin.width, land);

  canvas.style.transform = `translate3d(${x-startX}px, ${y-startY}px, 0) scale(${scale})`;
  canvas.style.opacity = 1 - fade;
  const leave = ease(progress / .23);
  intro.style.transform = `translate3d(${-leave*35}%, ${-leave*18}%, 0) scale(${1-leave*.2})`;
  intro.style.opacity = 1 - leave;
  intro.inert = leave === 1;
  study.inert = progress > .15;
  stage.style.setProperty('--guides', 1 - ease(progress/.12));
  stage.style.setProperty('--wash', morph);
  index.style.setProperty('--heading', progress === 0 ? 1 : fade);
  index.style.setProperty('--views', ease((progress - .88)/.11));
}

function setPaused(value) {
  paused = value;
  pause.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  pause.classList.toggle('paused', paused);
  requestDraw();
}
function resetView() {
  yaw = .34;
  pitch = .23;
  reset.hidden = true;
  requestDraw();
}
pause.onclick = () => setPaused(!paused);
reset.onclick = resetView;
setPaused(paused);

function animate(time) {
  frame = 0;
  const manual = layoutDirty;
  if (layoutDirty) {
    compose();
    layoutDirty = false;
  }
  if (!visible || progress >= .96) return;
  const playing = !paused && !drag && progress === 0;
  if (!playing || manual || time - lastTime >= 32) {
    if (playing) phase += Math.min(time - lastTime, 70) / 1000;
    lastTime = time;
    const turn = yaw + sin(phase*.55)*.075 + ease(progress/.44)*2.8;
    draw(turn, pitch + .15*sin(progress*PI), phase, morph);
  }
  if (playing) requestDraw();
}
function requestDraw() {
  if (!frame) frame = requestAnimationFrame(animate);
}
function scheduleLayout() {
  layoutDirty = true;
  requestDraw();
}
document.fonts.ready.then(() => {
  sampleTitle();
  scheduleLayout();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) {
    window.addEventListener('scroll', scheduleLayout, { passive: true });
    scheduleLayout();
  } else {
    index.style.removeProperty('--heading');
    index.style.removeProperty('--views');
    window.removeEventListener('scroll', scheduleLayout);
  }
}).observe(story);
new ResizeObserver(scheduleLayout).observe(stage);
motion.addEventListener('change', () => {
  setPaused(motion.matches);
  scheduleLayout();
});
new MutationObserver(requestDraw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
canvas.onpointerdown = event => {
  canvas.setPointerCapture(event.pointerId);
  drag = { x: event.clientX, y: event.clientY, yaw, pitch };
};
canvas.onpointermove = event => {
  if (!drag) return;
  yaw = drag.yaw + (event.clientX - drag.x) * 5 / canvas.clientWidth;
  pitch = Math.max(-.35, Math.min(.55, drag.pitch + (event.clientY - drag.y) * .004));
  reset.hidden = false;
  requestDraw();
};
canvas.onlostpointercapture = () => {
  drag = null;
  requestDraw();
};
canvas.onkeydown = event => {
  if (event.key === 'ArrowLeft') yaw -= .18;
  else if (event.key === 'ArrowRight') yaw += .18;
  else if (event.key === 'Home') { event.preventDefault(); return resetView(); }
  else return;
  event.preventDefault();
  reset.hidden = false;
  requestDraw();
};
