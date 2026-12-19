/**
 * Landing page motion.
 *
 * A direct port of the behaviour script from the Doop concept
 * "Saefr Photos — landing page concept" so the site moves exactly like the
 * approved prototype:
 *
 *   1. hero    — eased scroll chase, the pinned rig and the looping
 *               phone ⇄ laptop backup story (outbound batch, on-device
 *               processing, laptop fill, return lane)
 *   2. compare — a wall-clock lens journey from the cloud to the private
 *               monitor, with the aperture clipping the print pile and the
 *               lock driven by real geometric overlap
 *
 * Header state, theme and the footer year are separate (see `chrome.ts`), so
 * this module owns the homepage motion only.
 *
 * Everything freezes when offscreen or when the page is hidden, and the whole
 * motion layer collapses to a static, fully-populated state under
 * `prefers-reduced-motion`. The returned cleanup removes every listener and
 * observer, which keeps React strict-mode and route changes safe.
 */

/* -------------------------------------------------------------------------- */
/* helpers                                                                    */
/* -------------------------------------------------------------------------- */

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const stepToward = (value: number, goal: number, maxStep: number) => {
  const diff = goal - value;
  if (Math.abs(diff) <= maxStep) return goal;
  return value + Math.sign(diff) * maxStep;
};
const fmt = (value: number) => String(Math.round(value * 100) / 100);
const SVG_NS = 'http://www.w3.org/2000/svg';

/* -------------------------------------------------------------------------- */
/* mount                                                                      */
/* -------------------------------------------------------------------------- */

export function initLandingMotion(): () => void {
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  let disposed = false;

/* -------------------------------------------------------------------------- */
/* hero: element lookup                                                       */
/* -------------------------------------------------------------------------- */

const track = document.querySelector<HTMLElement>('[data-hero-track]');
const devices = document.querySelector<HTMLElement>('[data-devices]');
const phoneEl = document.querySelector<HTMLElement>('[data-phone]');
const laptopEl = document.querySelector<HTMLElement>('[data-laptop]');
const copy = document.querySelector<HTMLElement>('[data-hero-copy]');
const endcardEl = document.querySelector<HTMLElement>('[data-hero-endcard]');
const beamSvg = document.querySelector<SVGSVGElement>('[data-beam]');
const routePath = document.querySelector<SVGPathElement>('[data-beam-route]');
const returnPath = document.querySelector<SVGPathElement>('[data-beam-return]');
const glyphStreams = {
  a: document.querySelector<SVGGElement>('[data-glyph-stream="a"]'),
  b: document.querySelector<SVGGElement>('[data-glyph-stream="b"]'),
};
const travellerLayer = document.querySelector<SVGSVGElement>('[data-traveller-layer]');
const travellerGroups = [0, 1, 2].map((i) => document.querySelector<SVGGElement>(`[data-traveller="${i}"]`));
const travellerPhotos = travellerGroups.map((g) => g?.querySelector<SVGImageElement>('[data-traveller-photo]') ?? null);
const travellerPlates = travellerGroups.map((g) => g?.querySelector<SVGRectElement>('[data-traveller-plate]') ?? null);
const travellerClip = document.querySelector<SVGRectElement>('[data-traveller-clip]');
const phoneImage = document.querySelector<HTMLImageElement>('.phone .device-image');
const laptopImage = document.querySelector<HTMLImageElement>('.laptop .device-image');
const backupControl = document.querySelector<HTMLElement>('[data-backup]');
const backupLabel = document.querySelector<HTMLElement>('[data-backup-label]');
const laptopHud = document.querySelector<HTMLElement>('[data-laptop-hud]');
const hudStatus = document.querySelector<HTMLElement>('[data-hud-status]');
const hudCount = document.querySelector<HTMLElement>('[data-hud-count]');
const hudMeter = document.querySelector<HTMLElement>('[data-hud-meter]');
const hudCells = [0, 1, 2].map((i) => document.querySelector<HTMLElement>(`[data-hud-cell="${i}"]`));
const phoneHud = document.querySelector<HTMLElement>('[data-phone-hud]');
const phoneHudTitle = document.querySelector<HTMLElement>('[data-phone-hud-title]');
const phoneHudCount = document.querySelector<HTMLElement>('[data-phone-hud-count]');
const phoneHudFill = document.querySelector<HTMLElement>('[data-phone-hud-fill]');
const compareSection = document.querySelector<HTMLElement>('[data-compare-section]');
const leftArt = document.querySelector<HTMLElement>('[data-compare="left"]');
const rightArt = document.querySelector<HTMLElement>('[data-compare="right"]');
const archiveFrame = document.querySelector<HTMLElement>('[data-archive]');
const archiveArt = document.querySelector<HTMLImageElement>('[data-archive-art]');
const leftLens = document.querySelector<HTMLElement>('[data-lens]');
const lensAperture = leftLens?.querySelector<HTMLElement>('.lens-aperture') ?? null;
const lensLock = document.querySelector<HTMLElement>('[data-lens-lock]');
const printStack = document.querySelector<HTMLElement>('[data-print-stack]');
const printPile = document.querySelector<HTMLElement>('.print-pile');
const vaultPlane = document.querySelector<HTMLElement>('[data-vault-plane]');
const vaultLock = document.querySelector<HTMLElement>('[data-vault-lock]');

/* Slots and rings are authored in the template at their measured positions;
   these maps only toggle their states. */
const slotEls = new Map<number, HTMLElement>();
for (const el of document.querySelectorAll<HTMLElement>('[data-slot]')) {
  slotEls.set(Number(el.dataset.slot), el);
}
const ringEls = new Map<string, HTMLElement>();
for (const el of document.querySelectorAll<HTMLElement>('[data-ring]')) {
  if (el.dataset.ring) ringEls.set(el.dataset.ring, el);
}
/* Existing library photos (group tiles 4..N) start arranged from the
   first position; as incoming photos land they reflow right/down into
   their final measured positions. Ordered final positions are slots 0-2
   followed by each existing tile's data-final-left/top. */
const existingEls: HTMLElement[] = [
  ...document.querySelectorAll<HTMLElement>('[data-existing]'),
].sort((a, b) => Number(a.dataset.existing) - Number(b.dataset.existing));
const positionExisting = (filledCount: number) => {
  // Ordered measured positions P0..P5: the 3 incoming slots, then the
  // existing tiles' final positions. Existing tile i sits at
  // P[i + filledCount] (tile 6 wraps to the second row at filledCount 3).
  const positions: Array<{ left: string; top: string }> = [];
  for (let i = 0; i < 3; i++) {
    const slot = slotEls.get(i);
    if (slot) positions.push({ left: slot.style.left, top: slot.style.top });
  }
  for (const el of existingEls) {
    if (el?.dataset.finalLeft && el?.dataset.finalTop) {
      positions.push({ left: el.dataset.finalLeft, top: el.dataset.finalTop });
    }
  }
  if (positions.length < 6) return;
  const slot0 = slotEls.get(0);
  // The tiles keep their authored left/top (the start position). Reflow is a
  // transform, measured from that base, so it never triggers layout.
  const host = (existingEls[0]?.offsetParent as HTMLElement | null) ?? null;
  const hostWidth = host?.clientWidth ?? 0;
  const hostHeight = host?.clientHeight ?? 0;
  existingEls.forEach((el, i) => {
    const target = positions[Math.min(positions.length - 1, i + filledCount)];
    const baseLeft = Number.parseFloat(el.style.left) || 0;
    const baseTop = Number.parseFloat(el.style.top) || 0;
    const dx = ((Number.parseFloat(target.left) - baseLeft) / 100) * hostWidth;
    const dy = ((Number.parseFloat(target.top) - baseTop) / 100) * hostHeight;
    el.style.setProperty('--shift-x', `${dx.toFixed(3)}px`);
    el.style.setProperty('--shift-y', `${dy.toFixed(3)}px`);
    // Width/height are uniform across the square grid; copy from a slot so
    // the row-wrap position keeps exactly the same tile size.
    if (slot0) {
      el.style.width = slot0.style.width;
      el.style.height = slot0.style.height;
    }
  });
};

/* -------------------------------------------------------------------------- */
/* story timeline                                                             */
/* -------------------------------------------------------------------------- */

/* One connected concept story, looping while the hero is pinned:
   press Backup → three photos leave the phone as one batch → laptop
   processing resolves dithered previews → the grid fills → the same assets
   return on the lower lane and are acknowledged on the phone → the
   endcard brand card fades in/out while the story resets behind it. */
const REVEAL_DONE = 0.56;

const STORY = {
  pressStart: 0.42,
  outStart: 0.86,
  stagger: 0.32,
  travel: 1.38,
  procLead: 0.16,
  procDur: 2.05,
  revealLead: 0.12,
  revealGap: 1.05,
  revealDur: 0.86,
  fillGap: 0.1,
  fillStagger: 0.3,
  fillDur: 0.4,
  holdDur: 1.5,
  retStagger: 0.32,
  retTravel: 1.38,
  completeDur: 1.9,
  endcardIn: 0.55,
  endcardHold: 1.05,
  endcardOut: 0.55,
  idleTail: 0.35,
  fillStart: 0,
  retStart: 0,
};

const BATCH = 3;
const departOut = (i: number) => STORY.outStart + i * STORY.stagger;
const arriveOut = (i: number) => departOut(i) + STORY.travel;
const departRet = (i: number) => STORY.retStart + i * STORY.retStagger;
const arriveRet = (i: number) => departRet(i) + STORY.retTravel * 0.9;

const OUT_END = departOut(BATCH - 1) + STORY.travel;
const PROC_START = OUT_END + STORY.procLead;
const PROC_END = PROC_START + STORY.procDur;
STORY.fillStart = PROC_END + STORY.fillGap;
const FILL_DONE = STORY.fillStart + (BATCH - 1) * STORY.fillStagger + STORY.fillDur;
STORY.retStart = FILL_DONE + STORY.holdDur;
const RET_END = STORY.retStart + (BATCH - 1) * STORY.retStagger + STORY.retTravel;
/* End-of-loop brand card: fades in over the completed story, holds, then
   fades out as the cycle restarts. The story state resets behind the
   opaque card (ENDCARD_CLEAR = fully faded in) so no pop is visible. */
const ENDCARD_START = RET_END + STORY.completeDur;
const ENDCARD_CLEAR = ENDCARD_START + STORY.endcardIn;
const ENDCARD_END = ENDCARD_CLEAR + STORY.endcardHold + STORY.endcardOut;
const CYCLE = ENDCARD_END + STORY.idleTail;

const PHASES: Array<[string, number]> = [
  ['idle', 0],
  ['press', STORY.pressStart],
  ['outbound', STORY.outStart],
  ['processing', PROC_START],
  ['laptop-fill', STORY.fillStart],
  ['hold', FILL_DONE],
  ['return', STORY.retStart],
  ['complete', RET_END],
  ['endcard', ENDCARD_START],
  ['reset', ENDCARD_END],
];

const phaseAt = (t: number) => {
  let phase = 'idle';
  for (const [name, start] of PHASES) {
    if (t >= start) phase = name;
    else break;
  }
  return phase;
};

/* Laptop queue headings, in order. Each pre-final title gets one full reveal
   beat; the final title only appears once the batch has landed. */
const LAPTOP_TITLES = ['Extracting EXIF metadata', 'On-Device ML', 'Recognizing faces', 'Synced to library'];
const titleIndexAt = (t: number) => {
  if (t >= FILL_DONE) return 3;
  if (t < PROC_START) return -1;
  return Math.min(2, Math.floor((t - PROC_START) / STORY.revealGap));
};

/* -------------------------------------------------------------------------- */
/* runtime state                                                              */
/* -------------------------------------------------------------------------- */

let motion = !mqReduce.matches;
let target = 0;
let current = 0;
let compareClock = 0;
let compareLeftClock = 0;
let compareRightClock = 0;
let compareStage = '';
let compareState = { settle: 0, glide: 0 };
let compareGoal = { settle: 0, glide: 0 };
let rafId: number | null = null;
let lastFrame = 0;
let routeLength = 1;
let returnLength = 1;
let travelRanges = { a: { t0: 0, t1: 1 }, b: { t0: 0, t1: 1 } };
let lensJourney:
  | {
      stacked: boolean;
      apertureR: number;
      base: { x: number; y: number };
      stack: { x: number; y: number };
      rest: { x: number; y: number };
      cloud: { x: number; y: number };
      screen: { x: number; y: number };
      screenHalf: { x: number; y: number };
      lift: number;
      swing: number;
    }
  | null = null;
let vaultProjection: { center: [number, number] } | null = null;
let heroVisible = true;
let loopTime = 0;
let storyPaused = false;
/* Resting distance below the sticky stage centre for the rig. Desktop keeps
   the approved 60vh rise; compact layouts start just below the action row so
   a phone/laptop preview is visible on the first screen. */
const RIG_REST_SCALE = 0.9;
let enterOffset = innerHeight * 0.6;
/* Completed laptop fills persist through reset/idle so the finished gallery
   never pops out between loops. They clear at the next backup's press beat. */
let laptopGalleryHeld = false;
const glyphs = {
  a: { items: [] as Array<{ el: SVGTextElement; base: number; step: number }>, total: 1, offset: 0, active: false },
  b: { items: [] as Array<{ el: SVGTextElement; base: number; step: number }>, total: 1, offset: 0, active: false },
};
let glyphClock = 0;

/* -------------------------------------------------------------------------- */
/* slots, rings, glyphs                                                       */
/* -------------------------------------------------------------------------- */

const setSlot = (index: number, filled: boolean) => {
  slotEls.get(index)?.classList.toggle('is-filled', filled);
};

const setRing = (device: 'phone' | 'laptop', index: number, on: boolean, synced = false) => {
  const el = ringEls.get(`${device}:${index}`);
  if (!el) return;
  el.classList.toggle('is-on', on);
  el.classList.toggle('is-synced', synced);
};

const clearRings = () => {
  for (const el of ringEls.values()) el.classList.remove('is-on', 'is-synced');
};

/* Sparse 0/1 streams replace solid strokes. Positions drift along the same
   path; characters change on a bounded, per-glyph cadence. */
const glyphBit = (i: number, step: number) => {
  let n = Math.imul(i + 1, 73856093) ^ Math.imul(step + 11, 19349663);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) & 1 ? '1' : '0';
};

const buildGlyphs = (lane: 'a' | 'b', path: SVGPathElement, total: number, fontSize: number) => {
  const state = glyphs[lane];
  const group = glyphStreams[lane];
  if (!group || !total) return;
  group.textContent = '';
  const spacing = Math.max(fontSize * 1.62, 11);
  const count = Math.max(5, Math.floor(total / spacing));
  state.items = [];
  state.total = total;
  for (let i = 0; i < count; i++) {
    const el = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
    el.setAttribute('font-size', fontSize.toFixed(2));
    el.setAttribute('aria-hidden', 'true');
    el.textContent = glyphBit(i, 0);
    group.appendChild(el);
    state.items.push({ el, base: (i + 0.5) / count, step: -1 });
  }
};

const renderGlyphs = (dt: number) => {
  glyphClock += dt;
  (['a', 'b'] as const).forEach((lane) => {
    const state = glyphs[lane];
    if (!state.items.length) return;
    const path = lane === 'a' ? routePath : returnPath;
    if (!path) return;
    const total = state.total;
    state.offset = (state.offset + dt * (state.active ? 0.085 : 0.01)) % 1;
    const cadence = state.active ? 0.22 : 0.6;
    state.items.forEach((item, i) => {
      const t = (item.base + state.offset) % 1;
      const p = path.getPointAtLength(total * t);
      const p2 = path.getPointAtLength(total * Math.min(1, t + 0.004));
      const direction = lane === 'b' ? -1 : 1;
      const angle = (Math.atan2(direction * (p2.y - p.y), direction * (p2.x - p.x)) * 180) / Math.PI;
      item.el.setAttribute('transform', `translate(${fmt(p.x)} ${fmt(p.y)}) rotate(${fmt(angle)})`);
      const step = Math.floor(glyphClock / cadence + i * 0.43);
      if (step !== item.step) {
        item.step = step;
        item.el.textContent = glyphBit(i, step + (lane === 'b' ? 7 : 0));
      }
    });
  });
};

const setGlyphLane = (lane: 'a' | 'b', active: boolean) => {
  const state = glyphs[lane];
  if (!state || state.active === active) return;
  state.active = active;
  glyphStreams[lane]?.classList.toggle('is-active', active);
};

const tAtX = (path: SVGPathElement, total: number, x: number, increasing: boolean) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 36; i++) {
    const mid = (lo + hi) / 2;
    const px = path.getPointAtLength(total * mid).x;
    if (increasing ? px < x : px > x) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};

/* -------------------------------------------------------------------------- */
/* hero anchors                                                               */
/* -------------------------------------------------------------------------- */

/* Projected box relative to `.hero-devices`, in its layout (unscaled) space.
   Mobile rotates each device around Y so the screen faces its partner; that
   keeps the screen's vertical edges vertical and projects the inner bezel to
   the AABB's inner edge, while the vertical centre follows the element. */
const projectedRect = (el: HTMLElement, box: DOMRect, scale: number) => {
  const rect = el.getBoundingClientRect();
  return {
    left: (rect.left - box.left) / scale,
    right: (rect.right - box.left) / scale,
    width: rect.width / scale,
    centerY: (rect.top + rect.bottom) / 2 / scale - box.top / scale,
  };
};

/* Inner bezel edges measured from the opaque pixels of each mockup. */
const PHONE_BEZEL_RIGHT = 0.9923;
const LAPTOP_BEZEL_LEFT = 0.0556;

const setupAnchors = () => {
  if (
    !devices ||
    devices.offsetWidth === 0 ||
    !phoneEl ||
    !laptopEl ||
    !routePath ||
    !returnPath
  )
    return;
  const box = devices.getBoundingClientRect();
  const scale = box.width / devices.offsetWidth;
  const phoneBox = projectedRect(phoneImage ?? phoneEl, box, scale);
  const laptopBox = projectedRect(laptopImage ?? laptopEl, box, scale);
  const phone = {
    w: phoneEl.offsetWidth,
    h: phoneEl.offsetHeight,
  };
  const laptop = {
    w: laptopEl.offsetWidth,
    h: laptopEl.offsetHeight,
  };

  // Route to the real opaque silhouettes, never the transparent image box.
  // The chip is not clipped: it passes behind the alpha and the hardware
  // itself hides it, so it stays whole until it touches the bezel. The
  // projected AABB gives the true inner vertical edge of each rotated screen.
  const leftEdge = phoneBox.left + phoneBox.width * PHONE_BEZEL_RIGHT;
  const rightEdge = laptopBox.left + laptopBox.width * LAPTOP_BEZEL_LEFT;
  const gap = rightEdge - leftEdge;
  if (gap <= 0) return;

  // Beam centre follows the two screen centres, not the image boxes: the
  // laptop screen sits above the base, the phone screen is centred. Rotation
  // around Y scales each vertical edge about the same centre, so the screen
  // centre's vertical offset from the element centre is unchanged.
  const phoneScreenY = phoneBox.centerY + (0.4995 - 0.5) * phone.h;
  const laptopScreenY = laptopBox.centerY + (0.4589 - 0.5) * laptop.h;
  const centerY = (phoneScreenY + laptopScreenY) / 2;

  // One continuous quadratic per lane, extended underneath the bezels.
  const sep = clamp(gap * 0.335, 20, 89);
  const bow = gap * 0.072;
  const lead = Math.min(gap / 2, 36);
  const upperY = centerY - sep / 2;
  const lowerY = centerY + sep / 2;
  const lane = (startX: number, endX: number, edgeY: number, bowY: number) => {
    const midX = (startX + endX) / 2;
    const midY = edgeY + bowY;
    const endY = midY - bowY * Math.pow((gap + 2 * lead) / gap, 2);
    const point = (x: number, y: number) => `${fmt(x)} ${fmt(y)}`;
    return `M ${point(startX, endY)} Q ${point(midX, 2 * midY - endY)} ${point(endX, endY)}`;
  };

  routePath.setAttribute('d', lane(leftEdge - lead, rightEdge + lead, upperY, bow));
  returnPath.setAttribute('d', lane(rightEdge + lead, leftEdge - lead, lowerY, -bow));
  routeLength = routePath.getTotalLength() || 1;
  returnLength = returnPath.getTotalLength() || 1;

  // The lane itself is only geometry; the visible text is a glyph stream.
  const glyphSize = clamp(phone.w * 0.065, 10, 13);
  buildGlyphs('a', routePath, routeLength, glyphSize);
  buildGlyphs('b', returnPath, returnLength, glyphSize);
  renderGlyphs(0);

  // Chip geometry: t=0/t=1 sit just inside the source/destination hardware,
  // so the alpha occlusion hides the flake naturally at both ends while its
  // visible run covers the whole gap.
  const size = clamp(phone.w * 0.2, 18, 44);
  const inner = size - Math.max(2, size * 0.052) * 2;
  const inset = size * 0.62;
  travelRanges.a = {
    t0: tAtX(routePath, routeLength, leftEdge - inset, true),
    t1: tAtX(routePath, routeLength, rightEdge + inset, true),
  };
  travelRanges.b = {
    t0: tAtX(returnPath, returnLength, rightEdge + inset, false),
    t1: tAtX(returnPath, returnLength, leftEdge - inset, false),
  };

  for (const plate of travellerPlates) {
    if (!plate) continue;
    plate.setAttribute('x', fmt(-size / 2));
    plate.setAttribute('y', fmt(-size / 2));
    plate.setAttribute('width', fmt(size));
    plate.setAttribute('height', fmt(size));
    plate.setAttribute('rx', fmt(size * 0.155));
  }
  for (const photo of travellerPhotos) {
    if (!photo) continue;
    photo.setAttribute('x', fmt(-inner / 2));
    photo.setAttribute('y', fmt(-inner / 2));
    photo.setAttribute('width', fmt(inner));
    photo.setAttribute('height', fmt(inner));
  }
  if (travellerClip) {
    travellerClip.setAttribute('x', fmt(-inner / 2));
    travellerClip.setAttribute('y', fmt(-inner / 2));
    travellerClip.setAttribute('width', fmt(inner));
    travellerClip.setAttribute('height', fmt(inner));
    travellerClip.setAttribute('rx', fmt(size * 0.095));
  }

  if (backupControl) backupControl.style.fontSize = `${clamp(phone.w * 0.034, 4.6, 7.8).toFixed(2)}px`;
};

const placeTraveller = (index: number, lane: 'a' | 'b', t: number) => {
  const path = lane === 'a' ? routePath : returnPath;
  const total = lane === 'a' ? routeLength : returnLength;
  const group = travellerGroups[index];
  if (!path || !group) return;
  const point = path.getPointAtLength(total * t);
  const rotate = lane === 'a' ? -4 + 8 * t : 4 - 8 * t;
  group.setAttribute('transform', `translate(${fmt(point.x)} ${fmt(point.y)}) rotate(${fmt(rotate)})`);
};

/* -------------------------------------------------------------------------- */
/* hero render + story state                                                  */
/* -------------------------------------------------------------------------- */

/* Desktop keeps the approved 60vh rise. Compact portrait/tablet layouts peek
   the top third of the rig into the hero on first paint, matching the desktop
   composition. Short landscape (<=560px tall) still measures the action row so
   the artwork clears the CTAs while staying on the first screen. */
const CTA_CLEARANCE = 26; // the 24px requirement plus a subpixel guard
const COMPACT_PEEK = 1 / 3;

const updateEnterOffset = () => {
  if (!devices || !copy) {
    enterOffset = innerHeight * 0.6;
    return;
  }
  const compact = innerWidth <= 900 || innerHeight <= 560;
  const stage = devices.parentElement;
  if (!compact || !stage || !devices.offsetHeight) {
    enterOffset = innerHeight * 0.6;
    return;
  }
  if (innerHeight > 560) {
    // At progress 0 the rig renders at RIG_REST_SCALE (0.9). Offset it so
    // its top edge sits renderedHeight/3 above the viewport bottom, leaving
    // exactly the top third visible as the page loads (like desktop).
    const renderedHeight = devices.offsetHeight * RIG_REST_SCALE;
    enterOffset = Math.max(
      0,
      innerHeight * 0.5 + renderedHeight * (0.5 - COMPACT_PEEK),
    );
    return;
  }
  // offsetTop/offsetHeight ignore the scroll-chase transform, so this is the
  // resting action row even mid-page or while the browser bars move. Portrait
  // centres the copy with translateY(-50%); short landscape anchors its top.
  const short = innerHeight <= 560;
  const copyBottom = copy.offsetTop + copy.offsetHeight * (short ? 1 : 0.5);
  // The fixed-height rig centres its flex children, and in short landscape
  // the phone is taller than the container: the painted envelope starts
  // above [data-devices]' own box. Reference the highest real edge (the
  // container or either device), not just half the container.
  const halfContainer = devices.offsetHeight / 2;
  let envelopeTop = -halfContainer;
  for (const el of [phoneEl, laptopEl]) {
    if (el) envelopeTop = Math.min(envelopeTop, el.offsetTop - halfContainer);
  }
  // translate(-50%, calc(-50% + var(--devices-y))) scale(var(--devices-scale))
  // applies the Y offset after the scale: one pixel of enterOffset moves the
  // painted envelope one pixel. Scale about the container centre, then place
  // the envelope's top edge at copyBottom + clearance.
  enterOffset = Math.max(
    0,
    copyBottom + CTA_CLEARANCE - stage.clientHeight / 2 - RIG_REST_SCALE * envelopeTop,
  );
};

/* -------------------------------------------------------------------------- */
/* enlarged-text fallback                                                     */
/* -------------------------------------------------------------------------- */

/* The pinned hero centres the copy in the stage, so enlarged text (root font
   or per-element scaling) can push the title under the fixed header and the
   actions off the first screen. When the copy no longer fits between the
   measured header and the viewport, land the hero in normal document flow
   (CSS: `body.hero-static`) so it reads below the header and scrolls. The
   measurement uses offsetHeight/scrollWidth, which ignore the scroll-chase
   transform. Default fonts never trip it, leaving the approved motion alone. */
const headerEl = document.querySelector<HTMLElement>('.site-header');
const HERO_FIT_GAP = 16;
let heroStatic = false;

const heroFitAvailable = () => {
  const headerH = headerEl?.getBoundingClientRect().height ?? 0;
  // Short landscape anchors the copy under the header itself, so it needs
  // less reserve than the vertically centred portrait/tablet layout.
  return innerHeight <= 560
    ? innerHeight - headerH - HERO_FIT_GAP
    : innerHeight - headerH - HERO_FIT_GAP * 2;
};

const heroCopyConstrained = () => {
  if (!copy) return false;
  const available = heroFitAvailable();
  return available <= 0 || copy.offsetHeight > available || copy.scrollWidth > copy.clientWidth + 2;
};

const applyHeroFit = () => {
  if (mqReduce.matches || !copy || !track) {
    heroStatic = false;
    document.body.classList.remove('hero-static');
    return false;
  }
  // The static copy can be slightly narrower than the pinned one, so require
  // clear headroom before re-pinning; this keeps the decision from flipping
  // back and forth around the threshold (the copy is a ResizeObserver target).
  heroStatic = heroStatic
    ? heroFitAvailable() < 0 || copy.offsetHeight > heroFitAvailable() * 0.8
    : heroCopyConstrained();
  document.body.classList.toggle('hero-static', heroStatic);
  return heroStatic;
};

const renderHero = (p: number) => {
  if (!copy || !devices) return;
  copy.style.setProperty('--copy-y', `${-p * 62}svh`);
  copy.style.setProperty('--copy-o', String(clamp(1 - p * 2.15)));

  // Rise and settle the rig early enough that the receive loop has room to
  // play while the hero is pinned.
  const reveal = smooth(0.04, REVEAL_DONE, p);
  devices.style.setProperty('--devices-y', `${(1 - reveal) * enterOffset}px`);
  devices.style.setProperty('--devices-scale', String(RIG_REST_SCALE + (1 - RIG_REST_SCALE) * reveal));

  // The glyph lanes fade in with the rig, not as a drawn stroke.
  if (beamSvg) beamSvg.style.opacity = String(smooth(0.1, 0.42, p));
};

const applyStoryState = () => {
  if (!devices) return;
  const t = loopTime;
  const phase = phaseAt(t);
  const resetting = t >= ENDCARD_START;
  /* The completed gallery survives until the endcard is fully opaque;
     behind it the story resets (slots clear, existing photos slide back
     to the front) so the fade-out reveals the initial arranged grid. */
  const atNextBackup = t >= STORY.pressStart && t < STORY.outStart;
  if (atNextBackup || t >= ENDCARD_CLEAR) laptopGalleryHeld = false;
  else if (t >= FILL_DONE) laptopGalleryHeld = true;

  let outArrived = 0;
  let retArrived = 0;
  let laptopFilled = 0;
  let inFlight = 0;
  let flightLane = '';
  const pressOn = t >= STORY.pressStart && t < departOut(BATCH - 1) + 0.45;

  for (let i = 0; i < BATCH; i++) {
    const outDone = t >= arriveOut(i);
    const fillDone = t >= STORY.fillStart + i * STORY.fillStagger + STORY.fillDur;
    const retDone = t >= arriveRet(i);
    const laptopTileVisible =
      !atNextBackup && t < ENDCARD_CLEAR && (laptopGalleryHeld || fillDone);
    if (outDone && !resetting) outArrived++;
    if (laptopTileVisible) laptopFilled++;
    if (retDone && !resetting) retArrived++;

    // The phone's captured library is never cleared or repopulated: returned
    // photos are acknowledged in place with a brief synced ring instead.
    const retLanded = departRet(i) + STORY.retTravel;
    const synced = !resetting && t >= retLanded && t < retLanded + 0.62;
    setRing('phone', i, pressOn && t < departOut(i) + 0.14, synced);

    // The laptop tile waits for processing, then fills in batch order.
    setSlot(i, laptopTileVisible);

    // Selection rings: the laptop tiles as the same assets leave on return.
    setRing('laptop', i, t >= STORY.retStart - 0.08 && t < departRet(i) + 0.24);

    const group = travellerGroups[i];
    if (group) group.style.display = 'none';
    let lane: 'a' | 'b' | '' = '';
    let u = 0;
    if (t >= departOut(i) && t < arriveOut(i)) {
      lane = 'a';
      u = (t - departOut(i)) / STORY.travel;
    } else if (t >= departRet(i) && t < departRet(i) + STORY.retTravel) {
      lane = 'b';
      u = (t - departRet(i)) / STORY.retTravel;
    }
    if (lane) {
      inFlight++;
      flightLane = lane;
      const range = travelRanges[lane];
      const eased = easeInOut(clamp(u));
      if (group) group.style.display = '';
      placeTraveller(i, lane, range.t0 + (range.t1 - range.t0) * eased);
    }
  }

  // Existing library photos reflow as incoming photos land (and slide
  // back behind the endcard when the cycle resets).
  positionExisting(laptopFilled);

  // Endcard: fade in over the completed story, hold opaque while the
  // story resets behind it, then fade out into the next cycle.
  if (endcardEl) {
    let endcardOpacity = 0;
    if (t >= ENDCARD_START && t < ENDCARD_CLEAR) {
      endcardOpacity = smooth(0, 1, (t - ENDCARD_START) / STORY.endcardIn);
    } else if (t >= ENDCARD_CLEAR && t < ENDCARD_CLEAR + STORY.endcardHold) {
      endcardOpacity = 1;
    } else if (t >= ENDCARD_CLEAR + STORY.endcardHold && t < ENDCARD_END) {
      endcardOpacity = 1 - smooth(0, 1, (t - ENDCARD_CLEAR - STORY.endcardHold) / STORY.endcardOut);
    }
    endcardEl.style.opacity = String(endcardOpacity);
    endcardEl.style.visibility = endcardOpacity > 0 ? 'visible' : 'hidden';
    devices.dataset.endcard = endcardOpacity.toFixed(2);
  }

  // Lane activity: the upper stream only flows while the batch is outbound,
  // the lower stream only on the return. Idle otherwise.
  setGlyphLane('a', t >= departOut(0) - 0.12 && t < OUT_END);
  setGlyphLane('b', t >= STORY.retStart - 0.12 && t < RET_END);

  if (travellerLayer) {
    travellerLayer.style.opacity = inFlight ? '1' : '0';
    travellerLayer.dataset.active = flightLane;
    travellerLayer.dataset.phase = inFlight ? 'flight' : phase;
  }

  // Backup control: a short, visible press before the first photo leaves.
  // Its label stays "Backup"; the phone panel carries the status.
  if (backupControl) {
    const backingUp = t >= STORY.pressStart && t < OUT_END;
    backupControl.classList.toggle('is-pressed', phase === 'press');
    backupControl.classList.toggle('is-running', backingUp);
    backupControl.style.setProperty('--backup-progress', String(clamp((t - STORY.outStart) / (OUT_END - STORY.outStart))));
    backupControl.dataset.state = phase === 'press' ? 'pressed' : backingUp ? 'running' : 'idle';
    if (backupLabel && backupLabel.textContent !== 'Backup') backupLabel.textContent = 'Backup';
  }

  // Phone status strip: visible from the simulated press until the last photo
  // has reached the laptop, above the tab bar and clear of the source row.
  if (phoneHud) {
    const phoneHudOn = t >= STORY.pressStart && t < OUT_END + 0.22;
    phoneHud.classList.toggle('is-on', phoneHudOn);
    phoneHud.dataset.state = phoneHudOn ? 'backing-up' : 'idle';
    if (phoneHudTitle && phoneHudTitle.textContent !== 'Backing up photos') {
      phoneHudTitle.textContent = 'Backing up photos';
    }
    const phoneProgress = clamp((t - STORY.outStart) / (OUT_END - STORY.outStart));
    phoneHudFill?.style.setProperty('--phone-progress', String(phoneProgress));
    const phoneCountText = `${outArrived} / ${BATCH}`;
    if (phoneHudCount && phoneHudCount.textContent !== phoneCountText) {
      phoneHudCount.textContent = phoneCountText;
    }
  }

  // Laptop queue: three named beats resolve the dither previews, then the grid
  // fills. The final title only appears once the batch has landed.
  if (laptopHud) {
    const hudOn = t >= PROC_START && t < STORY.retStart;
    laptopHud.classList.toggle('is-on', hudOn);
    const titleIndex = titleIndexAt(t);
    const title = titleIndex >= 0 ? LAPTOP_TITLES[titleIndex] : LAPTOP_TITLES[0];
    laptopHud.dataset.state = t >= FILL_DONE ? 'done' : 'processing';
    laptopHud.dataset.title = title;
    laptopHud.dataset.titleIndex = String(titleIndex);
    if (hudStatus && hudStatus.textContent !== title) hudStatus.textContent = title;

    let revealed = 0;
    hudCells.forEach((cell, i) => {
      if (!cell) return;
      const start = PROC_START + STORY.revealLead + i * STORY.revealGap;
      const r = clamp((t - start) / STORY.revealDur);
      cell.style.setProperty('--reveal', String(Math.round(r * 10) / 10));
      cell.style.setProperty('--chroma', String(0.35 + 0.65 * r));
      cell.classList.toggle('is-revealed', r >= 1);
      if (r >= 1) revealed++;
    });
    const countText = `${revealed} / ${BATCH}`;
    if (hudCount && hudCount.textContent !== countText) hudCount.textContent = countText;
    hudMeter?.style.setProperty('--hud-progress', String(clamp((t - PROC_START) / (FILL_DONE - PROC_START))));
  }

  // Test/readout hooks live on real element data attributes.
  devices.dataset.phase = phase;
  devices.dataset.storyPhase = phase;
  devices.dataset.batch = String(BATCH);
  devices.dataset.outboundArrived = String(resetting ? 0 : outArrived);
  devices.dataset.laptopFilled = String(laptopFilled);
  devices.dataset.returnArrived = String(resetting ? 0 : retArrived);
  devices.dataset.phoneFilled = String(resetting ? 0 : retArrived);
  devices.dataset.phoneSynced = String(resetting ? 0 : retArrived);
  devices.dataset.inFlight = String(inFlight);
  devices.dataset.processing = (resetting ? 0 : clamp((t - PROC_START) / (FILL_DONE - PROC_START))).toFixed(2);
  devices.dataset.hudTitle = titleIndexAt(t) >= 0 ? LAPTOP_TITLES[titleIndexAt(t)] : '';
};

const isHeroVisible = () => {
  if (!devices) return true;
  const rect = devices.getBoundingClientRect();
  const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
  const center = rect.top + rect.height / 2;
  // Keep the loop moving while the devices — and the lanes between them — are
  // meaningfully on screen; freeze it once the hero has scrolled past.
  return visible > rect.height * 0.25 && center > innerHeight * 0.08 && center < innerHeight * 0.92;
};

const advanceLoop = (dt: number) => {
  heroVisible = isHeroVisible() && !document.hidden;
  // Decorative HUD pulses pause with the story once the rig leaves the
  // viewport (or the tab is hidden); CSS keys off this attribute.
  if (devices && devices.dataset.inView !== String(heroVisible)) {
    devices.dataset.inView = String(heroVisible);
  }
  const active = motion && heroVisible && current >= REVEAL_DONE;
  if (current < 0.14 && loopTime !== 0) loopTime = 0;
  if (active && !storyPaused) {
    loopTime = (loopTime + dt) % CYCLE;
    renderGlyphs(dt);
  }
  applyStoryState();
  return active && !storyPaused;
};

/* -------------------------------------------------------------------------- */
/* compare: vault projection + lens journey                                   */
/* -------------------------------------------------------------------------- */

/* Safe inner panel area read from the archive render (1448 × 1086), inset a
   few pixels from the glossy bezel. Order: TL, TR, BR, BL. */
const SCREEN_QUAD: Array<[number, number]> = [
  [147 / 1448, 91 / 1086],
  [990 / 1448, 195 / 1086],
  [965 / 1448, 714 / 1086],
  [126 / 1448, 616 / 1086],
];

const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const solveLinear = (A: number[][], b: number[]) => {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[pivot][i])) pivot = r;
    }
    [A[i], A[pivot]] = [A[pivot], A[i]];
    [b[i], b[pivot]] = [b[pivot], b[i]];
    const p = A[i][i] || 1e-12;
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / p;
      if (!f) continue;
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let c = i + 1; c < n; c++) sum -= A[i][c] * x[c];
    x[i] = sum / (A[i][i] || 1e-12);
  }
  return x;
};

/* Homography mapping the unit square to a four-corner quad. */
const unitToQuad = (quad: Array<[number, number]>) => {
  const A: number[][] = [];
  const b: number[] = [];
  const pts = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  pts.forEach(([u, v], i) => {
    const [x, y] = quad[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
    b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
    b.push(y);
  });
  return solveLinear(A, b);
};

const matrix3dFor = (w: number, h: number, quad: Array<[number, number]>) => {
  const m = unitToQuad(quad);
  return `matrix3d(${[
    m[0] / w,
    m[3] / w,
    0,
    m[6] / w,
    m[1] / h,
    m[4] / h,
    0,
    m[7] / h,
    0,
    0,
    1,
    0,
    m[2],
    m[5],
    0,
    1,
  ].join(',')})`;
};

/* Project the library onto the monitor's screen: the plane is sized like the
   quad and warped with the same homography, so the masonry sits inside the
   photographed panel at any width. */
const setupVault = () => {
  if (!archiveFrame || !vaultPlane) return;
  const w = archiveFrame.offsetWidth;
  const h = archiveFrame.offsetHeight;
  if (!w || !h) return;
  const quad = SCREEN_QUAD.map(([nx, ny]) => [nx * w, ny * h] as [number, number]);
  const planeW = dist(quad[0], quad[1]);
  const planeH = dist(quad[0], quad[3]);
  const m = unitToQuad(quad);
  vaultPlane.style.width = `${planeW.toFixed(2)}px`;
  vaultPlane.style.height = `${planeH.toFixed(2)}px`;
  vaultPlane.style.transform = matrix3dFor(planeW, planeH, quad);
  // The screen's true centre is the projective centre of the quad, not the
  // centre of its axis-aligned bounding box.
  const den = m[6] * 0.5 + m[7] * 0.5 + 1;
  const center: [number, number] = [
    (m[0] * 0.5 + m[1] * 0.5 + m[2]) / den,
    (m[3] * 0.5 + m[4] * 0.5 + m[5]) / den,
  ];
  vaultProjection = { center };
  vaultPlane.dataset.centerX = center[0].toFixed(2);
  vaultPlane.dataset.centerY = center[1].toFixed(2);
  setupLensJourney();
};

/* The glass is one object making one continuous journey: rest above the cloud,
   the cloud centre (where the print pile sits), and the projective centre of
   the monitor panel on the private side. */
const setupLensJourney = () => {
  if (!leftLens || !leftArt || !vaultPlane || !lensAperture) return;
  const art = leftArt.getBoundingClientRect();
  if (!art.width || !art.height) return;
  const ax = art.left + scrollX;
  const ay = art.top + scrollY;
  // The aperture is centred on its own left/top (it carries a
  // translate(-50%,-50%)), so its real centre is offsetLeft/offsetTop.
  const apX = leftLens.offsetLeft + lensAperture.offsetLeft;
  const apY = leftLens.offsetTop + lensAperture.offsetTop;
  const baseX = ax + apX;
  const baseY = ay + apY;
  const centered = vaultProjection?.center;
  if (!centered) return;
  const stackRect = printStack ? printStack.getBoundingClientRect() : art;
  // The lens parks on the fixed pile centre, which CSS anchors to the
  // measured opaque centre of the cloud body (not the asset box).
  const pileRect = printPile ? printPile.getBoundingClientRect() : stackRect;
  const pileCentre = {
    x: pileRect.left - art.left + pileRect.width / 2,
    y: pileRect.top - art.top + pileRect.height / 2,
  };
  const archiveRect = archiveFrame ? archiveFrame.getBoundingClientRect() : art;
  // The screen quad, in the archive frame's own pixels, gives the real extent
  // the aperture must genuinely overlap before any lock appears.
  const quad = SCREEN_QUAD.map(([nx, ny]) => [nx * archiveRect.width, ny * archiveRect.height] as [number, number]);
  const qx = quad.map(([x]) => x);
  const qy = quad.map(([, y]) => y);
  lensJourney = {
    stacked: !!(rightArt && rightArt.getBoundingClientRect().top >= art.bottom - 2),
    apertureR: lensAperture.offsetWidth / 2,
    base: { x: baseX, y: baseY },
    stack: { x: stackRect.left + scrollX, y: stackRect.top + scrollY },
    rest: { x: art.width * 0.55 - apX, y: art.height * 0.1 - apY },
    cloud: { x: pileCentre.x - apX, y: pileCentre.y - apY },
    screen: {
      x: archiveRect.left + scrollX + centered[0] - baseX,
      y: archiveRect.top + scrollY + centered[1] - baseY,
    },
    screenHalf: {
      x: (Math.max(...qx) - Math.min(...qx)) / 2,
      y: (Math.max(...qy) - Math.min(...qy)) / 2,
    },
    // A gentle arc over the divider on desktop; stacked layouts swing the
    // glass out around the centred caption on the way down.
    lift: art.height * 0.055,
    swing: -art.width * 0.28,
  };
};

/* One timed journey, continuously repeating: rest above the bare cloud → down
   onto the cloud (prints show through the aperture) → one arc over to the
   monitor (the lock appears only once the glass is truly over the screen) →
   back along the same path. Stops are pure time, never scroll distance. */
const DESK_CYCLE = 6.8;
const STACK_LEFT_CYCLE = 3.7;
const STACK_RIGHT_CYCLE = 4.1;

const deskScene = (t: number) => {
  if (t < 0.9) return { settle: 0, glide: 0 };
  if (t < 1.7) return { settle: easeInOut((t - 0.9) / 0.8), glide: 0 };
  if (t < 2.8) return { settle: 1, glide: 0 };
  if (t < 4.0) return { settle: 1, glide: easeInOut((t - 2.8) / 1.2) };
  if (t < 5.3) return { settle: 1, glide: 1 };
  if (t < 6.1) return { settle: 1, glide: 1 - easeInOut((t - 5.3) / 0.8) };
  if (t < 6.8) return { settle: 1 - easeInOut((t - 6.1) / 0.7), glide: 0 };
  return { settle: 0, glide: 0 };
};

const stackedLeftScene = (t: number) => {
  if (t < 0.35) return { settle: 0, glide: 0 };
  if (t < 1.05) return { settle: easeInOut((t - 0.35) / 0.7), glide: 0 };
  if (t < 2.45) return { settle: 1, glide: 0 };
  if (t < 3.15) return { settle: 1 - easeInOut((t - 2.45) / 0.7), glide: 0 };
  return { settle: 0, glide: 0 };
};

const stackedRightScene = (t: number) => {
  if (t < 0.4) return { settle: 1, glide: 0 };
  if (t < 1.6) return { settle: 1, glide: easeInOut((t - 0.4) / 1.2) };
  if (t < 3.0) return { settle: 1, glide: 1 };
  if (t < 3.8) return { settle: 1, glide: 1 - easeInOut((t - 3.0) / 0.8) };
  return { settle: 1, glide: 0 };
};

/* Meaningful view means the artwork is a real part of the viewport, not a
   sliver at an edge. */
const sceneInView = (el: HTMLElement | null) => {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  if (!rect.height) return false;
  const vh = innerHeight;
  const overlap = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
  return overlap >= rect.height * 0.34 && rect.top < vh * 0.86 && rect.bottom > vh * 0.14;
};

/* On stacked layouts each illustration owns the glass while it is the one the
   reader is actually looking at. */
const sceneFocus = (el: HTMLElement | null) => {
  if (!el) return -Infinity;
  const rect = el.getBoundingClientRect();
  if (!rect.height) return -Infinity;
  const vh = innerHeight;
  const visible = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
  const frac = visible / rect.height;
  if (frac < 0.34 || rect.top > vh * 0.86 || rect.bottom < vh * 0.14) return -Infinity;
  const centre = (Math.max(rect.top, 0) + Math.min(rect.bottom, vh)) / 2;
  return frac * 180 - Math.abs(centre - vh * 0.5);
};

/* Returns true while the animation still needs frames. */
const advanceCompare = (dt: number) => {
  let active = false;
  if (motion && !document.hidden) {
    if (lensJourney && lensJourney.stacked) {
      const leftFocus = sceneFocus(leftArt);
      const rightFocus = sceneFocus(rightArt);
      const stage = leftFocus === -Infinity && rightFocus === -Infinity ? '' : leftFocus >= rightFocus ? 'left' : 'right';
      if (stage) {
        active = true;
        compareStage = stage;
        if (stage === 'left') {
          compareLeftClock = (compareLeftClock + dt) % STACK_LEFT_CYCLE;
          compareGoal = stackedLeftScene(compareLeftClock);
        } else {
          compareRightClock = (compareRightClock + dt) % STACK_RIGHT_CYCLE;
          compareGoal = stackedRightScene(compareRightClock);
        }
      }
    } else {
      const on = sceneInView(leftArt) || sceneInView(rightArt);
      if (on) {
        active = true;
        compareStage = 'desktop';
        compareClock = (compareClock + dt) % DESK_CYCLE;
        compareGoal = deskScene(compareClock);
      }
    }
  }
  if (!active) {
    // Freeze exactly where the glass is: offscreen is a pause, not a cue.
    compareGoal = { settle: compareState.settle, glide: compareState.glide };
  }

  const ds = compareGoal.settle - compareState.settle;
  const dg = compareGoal.glide - compareState.glide;
  let moving = false;
  if (Math.abs(ds) > 0.0004 || Math.abs(dg) > 0.0004) {
    moving = true;
    const ease = 1 - Math.exp(-dt * 22);
    compareState.settle += ds * ease;
    compareState.glide += dg * ease;
    if (Math.abs(compareGoal.settle - compareState.settle) < 0.0004) compareState.settle = compareGoal.settle;
    if (Math.abs(compareGoal.glide - compareState.glide) < 0.0004) compareState.glide = compareGoal.glide;
  } else {
    compareState.settle = compareGoal.settle;
    compareState.glide = compareGoal.glide;
  }

  if (compareSection) compareSection.dataset.compareRunning = active ? 'true' : 'false';
  return active || moving;
};

const renderCompare = (settle: number, glide: number) => {
  if (leftLens && lensJourney) {
    let x = lerp(lensJourney.rest.x, lensJourney.cloud.x, settle);
    let y = lerp(lensJourney.rest.y, lensJourney.cloud.y, settle);
    x = lerp(x, lensJourney.screen.x, glide);
    y = lerp(y, lensJourney.screen.y, glide);
    // Both stops land on the exact measured targets because sin(0) and sin(pi)
    // are zero. Desktop lifts over the divider; stacked swings beside the
    // caption so the glass never collides with the type.
    if (lensJourney.stacked) x += Math.sin(Math.PI * glide) * lensJourney.swing;
    else y -= Math.sin(Math.PI * glide) * lensJourney.lift;

    leftLens.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    leftLens.dataset.settled = settle > 0.55 ? 'true' : 'false';
    leftLens.dataset.glide = glide.toFixed(3);

    if (printStack) {
      // The circle is the real aperture, projected into the scene's own
      // coordinates. Anything outside it — including the whole pile once the
      // glass has left the cloud — shows nothing. The pile never moves.
      const clipX = lensJourney.base.x + x - lensJourney.stack.x;
      const clipY = lensJourney.base.y + y - lensJourney.stack.y;
      printStack.style.clipPath = `circle(${lensJourney.apertureR.toFixed(2)}px at ${clipX.toFixed(2)}px ${clipY.toFixed(2)}px)`;
      printStack.dataset.clipX = clipX.toFixed(2);
      printStack.dataset.clipY = clipY.toFixed(2);
    }

    // Lock and frost are driven by the aperture's real overlap with the screen
    // quad, not by a phase name.
    const lensR = lensJourney.apertureR;
    const screenCx = lensJourney.base.x + lensJourney.screen.x;
    const screenCy = lensJourney.base.y + lensJourney.screen.y;
    const cx = lensJourney.base.x + x;
    const cy = lensJourney.base.y + y;
    const overlap = clamp(
      1 -
        Math.max(
          Math.abs(cx - screenCx) / (lensJourney.screenHalf.x + lensR),
          Math.abs(cy - screenCy) / (lensJourney.screenHalf.y + lensR),
        ),
    );
    const locked = smooth(0.08, 0.62, overlap);
    const screenLock = smooth(0.4, 0.9, overlap);

    if (lensLock) lensLock.style.opacity = locked.toFixed(3);
    // Exactly one lock, inside the aperture. The static screen lock is kept
    // for reduced motion only, where CSS pins it visible.
    if (vaultLock) vaultLock.style.opacity = '0';
    rightArt?.style.setProperty('--lock', screenLock.toFixed(3));
    leftLens.dataset.locked = locked.toFixed(3);
  }

  if (compareSection) {
    compareSection.dataset.compareStage = compareStage || '';
    compareSection.dataset.settle = settle.toFixed(3);
    compareSection.dataset.glide = glide.toFixed(3);
    compareSection.dataset.lock = rightArt ? rightArt.style.getPropertyValue('--lock') || '0' : '0';
  }
};

/* -------------------------------------------------------------------------- */
/* frame loop                                                                 */
/* -------------------------------------------------------------------------- */

const getProgress = () => {
  if (!motion || !track) return 0;
  const total = track.offsetHeight - innerHeight;
  if (total <= 1) return 1;
  return clamp(-track.getBoundingClientRect().top / total);
};

const ensureFrame = () => {
  if (disposed) return;
  if (rafId === null) {
    lastFrame = 0;
    rafId = requestAnimationFrame(tick);
  }
};

const tick = (now: number) => {
  if (disposed) {
    rafId = null;
    return;
  }
  if (!lastFrame) lastFrame = now;
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  let moving = false;

  if (Math.abs(target - current) >= 0.0006) {
    current = stepToward(current, target, 0.018);
    moving = true;
  } else {
    current = target;
  }

  const compareActive = advanceCompare(dt);

  renderHero(current);
  renderCompare(compareState.settle, compareState.glide);
  const looping = advanceLoop(dt);

  if (moving || looping || compareActive) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
    lastFrame = 0;
  }
};

const onScroll = () => {
  if (!motion) return;
  target = getProgress();
  heroVisible = isHeroVisible();
  ensureFrame();
};

/* -------------------------------------------------------------------------- */
/* static mode (reduced motion) + re-init                                     */
/* -------------------------------------------------------------------------- */

const showHudComplete = () => {
  if (!laptopHud) return;
  laptopHud.classList.add('is-on');
  laptopHud.dataset.state = 'done';
  laptopHud.dataset.title = LAPTOP_TITLES[3];
  laptopHud.dataset.titleIndex = '3';
  if (hudStatus) hudStatus.textContent = LAPTOP_TITLES[3];
  if (hudCount) hudCount.textContent = `${BATCH} / ${BATCH}`;
  hudMeter?.style.setProperty('--hud-progress', '1');
  hudCells.forEach((cell) => {
    if (!cell) return;
    cell.style.setProperty('--reveal', '1');
    cell.style.setProperty('--chroma', '1');
    cell.classList.add('is-revealed');
  });
};

const drawStaticBeam = () => {
  setupAnchors();
  if (beamSvg) beamSvg.style.opacity = '1';
  setGlyphLane('a', false);
  setGlyphLane('b', false);
  renderGlyphs(0);
  if (travellerLayer) {
    travellerLayer.style.opacity = '0';
    travellerLayer.dataset.active = '';
    travellerLayer.dataset.phase = 'complete';
  }
};

const setStatic = () => {
  motion = false;
  document.body.classList.remove('hero-motion');
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
    lastFrame = 0;
  }
  copy?.style.removeProperty('--copy-y');
  copy?.style.removeProperty('--copy-o');
  devices?.style.removeProperty('--devices-y');
  devices?.style.removeProperty('--devices-scale');
  compareClock = 0;
  compareLeftClock = 0;
  compareRightClock = 0;
  compareStage = '';
  compareState = { settle: 1, glide: 0 };
  compareGoal = { settle: 1, glide: 0 };
  loopTime = 0;
  // Keep the captured library tiles in place; only the laptop gains the
  // processed batch.
  for (let i = 0; i < BATCH; i++) setSlot(i, true);
  positionExisting(BATCH);
  if (endcardEl) {
    endcardEl.style.opacity = '0';
    endcardEl.style.visibility = 'hidden';
  }
  clearRings();
  if (backupControl) {
    backupControl.classList.remove('is-pressed', 'is-running');
    backupControl.dataset.state = 'done';
    if (backupLabel) backupLabel.textContent = 'Backup';
  }
  if (phoneHud) {
    phoneHud.classList.remove('is-on');
    phoneHud.dataset.state = 'complete';
  }
  showHudComplete();
  for (const group of travellerGroups) if (group) group.style.display = 'none';
  if (travellerLayer) {
    travellerLayer.style.opacity = '0';
    travellerLayer.dataset.active = '';
    travellerLayer.dataset.phase = 'complete';
  }
  if (devices) {
    devices.dataset.phase = 'complete';
    devices.dataset.batch = String(BATCH);
    devices.dataset.outboundArrived = String(BATCH);
    devices.dataset.laptopFilled = String(BATCH);
    devices.dataset.returnArrived = String(BATCH);
    devices.dataset.phoneFilled = String(BATCH);
    devices.dataset.phoneSynced = String(BATCH);
    devices.dataset.inFlight = '0';
    devices.dataset.processing = '1';
    devices.dataset.hudTitle = LAPTOP_TITLES[3];
    devices.dataset.inView = 'true';
  }
  setupVault();
  renderCompare(1, 0);
  requestAnimationFrame(() => {
    if (!disposed) drawStaticBeam();
  });
};

const setAnimated = () => {
  motion = true;
  document.body.classList.add('hero-motion');
  loopTime = 0;
  laptopGalleryHeld = false;
  requestAnimationFrame(() => {
    if (disposed) return;
    applyHeroFit();
    setupAnchors();
    setupVault();
    for (let i = 0; i < BATCH; i++) setSlot(i, false);
    positionExisting(0);
    clearRings();
    if (backupControl) {
      backupControl.classList.remove('is-pressed');
      backupControl.dataset.state = 'idle';
      if (backupLabel) backupLabel.textContent = 'Backup';
    }
    if (laptopHud) {
      laptopHud.classList.remove('is-on');
      laptopHud.dataset.state = 'processing';
      laptopHud.dataset.title = LAPTOP_TITLES[0];
      laptopHud.dataset.titleIndex = '0';
      if (hudStatus) hudStatus.textContent = LAPTOP_TITLES[0];
      if (hudCount) hudCount.textContent = `0 / ${BATCH}`;
      hudMeter?.style.setProperty('--hud-progress', '0');
      hudCells.forEach((cell) => {
        if (!cell) return;
        cell.style.setProperty('--reveal', '0');
        cell.style.setProperty('--chroma', '0.35');
        cell.classList.remove('is-revealed');
      });
    }
    if (phoneHud) {
      phoneHud.classList.remove('is-on');
      phoneHud.dataset.state = 'idle';
      if (phoneHudTitle) phoneHudTitle.textContent = 'Backing up photos';
      if (phoneHudCount) phoneHudCount.textContent = `0 / ${BATCH}`;
      phoneHudFill?.style.setProperty('--phone-progress', '0');
    }
    target = getProgress();
    current = target;
    compareClock = 0;
    compareLeftClock = 0;
    compareRightClock = 0;
    compareStage = '';
    compareState = { settle: 0, glide: 0 };
    compareGoal = { settle: 0, glide: 0 };
    heroVisible = isHeroVisible();
    updateEnterOffset();
    renderHero(current);
    renderCompare(compareState.settle, compareState.glide);
    applyStoryState();
    ensureFrame();
  });
};

const refreshMotion = () => {
  if (mqReduce.matches) setStatic();
  else setAnimated();
};

const relayout = () => {
  applyHeroFit();
  setupAnchors();
  setupVault();
  if (motion) {
    target = getProgress();
    current = target;
    heroVisible = isHeroVisible();
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastFrame = 0;
    }
    updateEnterOffset();
    renderHero(current);
    renderCompare(compareState.settle, compareState.glide);
    applyStoryState();
    ensureFrame();
  } else {
    renderCompare(1, 0);
    drawStaticBeam();
  }
};

/* -------------------------------------------------------------------------- */
/* boot                                                                       */
/* -------------------------------------------------------------------------- */

refreshMotion();

const onVisibility = () => {
  if (!document.hidden) ensureFrame();
};

addEventListener('scroll', onScroll, { passive: true });
onScroll();

addEventListener('resize', relayout);

document.addEventListener('visibilitychange', onVisibility);

/* Re-evaluate the preference live. The fallback keeps older Safari happy and
   the cleanup removes whichever form was registered. */
const onReduceChange = () => refreshMotion();
if (typeof mqReduce.addEventListener === 'function') {
  mqReduce.addEventListener('change', onReduceChange);
} else {
  mqReduce.addListener(onReduceChange);
}

let observer: ResizeObserver | null = null;
if ('ResizeObserver' in window) {
  let queued = false;
  observer = new ResizeObserver(() => {
    if (disposed || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!disposed) relayout();
    });
  });
  if (devices) observer.observe(devices);
  if (copy) observer.observe(copy);
  if (headerEl) observer.observe(headerEl);
  if (archiveFrame) observer.observe(archiveFrame);
  if (leftArt) observer.observe(leftArt);
  if (leftLens) observer.observe(leftLens);
}

const onAssetLoad = () => {
  if (!disposed) relayout();
};

if (archiveArt) {
  if (archiveArt.complete) relayout();
  else archiveArt.addEventListener('load', onAssetLoad, { once: true });
}

const lensImage = leftLens?.querySelector('img');
if (lensImage) {
  if (lensImage.complete) relayout();
  else lensImage.addEventListener('load', onAssetLoad, { once: true });
}

if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    if (!disposed) relayout();
  });
}

/* Narrow test hook: seek to a named phase or an absolute second, and read the
   live phase counters. Used for visual checks only. */
const phaseStarts: Record<string, number> = {
  idle: 0,
  press: STORY.pressStart,
  outbound: STORY.outStart + 0.5,
  processing: PROC_START + 0.85,
  'laptop-fill': STORY.fillStart + 0.55,
  hold: FILL_DONE + 0.35,
  return: STORY.retStart + 0.9,
  complete: RET_END + 0.35,
  endcard: ENDCARD_START + STORY.endcardIn + STORY.endcardHold / 2,
  'endcard-in': ENDCARD_START + STORY.endcardIn / 2,
  'endcard-out': ENDCARD_CLEAR + STORY.endcardHold + STORY.endcardOut / 2,
  reset: ENDCARD_END + 0.1,
  'title-1': PROC_START + 0.3,
  'title-2': PROC_START + STORY.revealGap + 0.3,
  'title-3': PROC_START + STORY.revealGap * 2 + 0.3,
  'title-4': FILL_DONE + 0.25,
};

Object.assign(window, {
  __saefrConcept: {
    cycle: CYCLE,
    phaseStarts,
    titles: LAPTOP_TITLES.slice(),
    outEnd: OUT_END,
    procStart: PROC_START,
    fillDone: FILL_DONE,
    retStart: STORY.retStart,
    seek(value: string | number) {
      loopTime = typeof value === 'string' ? (phaseStarts[value] ?? 0) : Number(value) || 0;
      applyStoryState();
      ensureFrame();
      return loopTime;
    },
    pause(value = true) {
      storyPaused = !!value;
      ensureFrame();
      return storyPaused;
    },
    state() {
      return {
        t: loopTime,
        paused: storyPaused,
        phase: phaseAt(loopTime),
        outboundArrived: Number(devices?.dataset.outboundArrived ?? 0),
        laptopFilled: Number(devices?.dataset.laptopFilled ?? 0),
        returnArrived: Number(devices?.dataset.returnArrived ?? 0),
        inFlight: Number(devices?.dataset.inFlight ?? 0),
        hudTitle: devices?.dataset.hudTitle ?? '',
        phoneHudOn: !!phoneHud?.classList.contains('is-on'),
        endcard: Number(devices?.dataset.endcard ?? 0),
      };
    },
  },
});

return () => {
  disposed = true;
  removeEventListener('scroll', onScroll);
  removeEventListener('resize', relayout);
  document.removeEventListener('visibilitychange', onVisibility);
  if (typeof mqReduce.removeEventListener === 'function') {
    mqReduce.removeEventListener('change', onReduceChange);
  } else {
    mqReduce.removeListener(onReduceChange);
  }
  observer?.disconnect();
  archiveArt?.removeEventListener('load', onAssetLoad);
  lensImage?.removeEventListener('load', onAssetLoad);
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastFrame = 0;
  document.body.classList.remove('hero-motion');
  delete (window as { __saefrConcept?: unknown }).__saefrConcept;
};

}
