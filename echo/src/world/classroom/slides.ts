import { TAU } from '../../core/math';
import { FRIDAY, type SlideArt } from '../../story/script';
import { font, roundRect, spaced } from '../../ui/draw';

/**
 * The teacher's slideshow on Friday, drawn in code: flat illustrations of one street (flats, a park, the youth
 * club, a second block) that change only in what each option changes, so the pictures can be compared at a glance.
 * Nothing here is an image file; every shape is a canvas path.
 */

type Sky = 'dawn' | 'day' | 'evening' | 'night';

interface Street {
  readonly sky: Sky;
  /** Fractions of windows glowing with Echo's blue, and lit warm. The rest are dark (or glass in daylight). */
  readonly echo: number;
  readonly warm: number;
  /** Little figures talking in some of the lit windows. */
  readonly talkers?: boolean;
  /** Children in the park, 0 for an empty one. */
  readonly park: number;
  readonly club: 'open' | 'closed' | 'busy' | 'queue';
  /** A 'Closed Saturdays' notice on the door: the club has cut its hours. */
  readonly cutHours?: boolean;
  readonly sign: string;
  readonly right?: 'flats' | 'lab';
  readonly echoSun?: boolean;
  /** The distant city: plain, or glowing with Echo. */
  readonly farEcho?: boolean;
  /** A child with an Echo earpiece walking up to the club's door, and someone there waving them in. */
  readonly walker?: boolean;
  readonly greeter?: boolean;
  /** A small group of friends on the pavement; `apart` leaves one standing off to the side. */
  readonly group?: 'together' | 'apart';
  readonly mural?: boolean;
  /** A dotted route from the club to a small house far away. */
  readonly route?: boolean;
}

const GROUND = 610;
const PIC_H = 770;
const CLOTHES = ['#f2a65a', '#5fb3a8', '#e56b6f', '#7a9cdb', '#f6d06f', '#9b8fd9', '#6fcf97'];
const ECHO = '#4f8dff';
const WARM = '#ffc56b';
const GOOD = '#7fe0b0';
const BAD = '#ffb86b';

const hash = (i: number): number => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const SKIES: Record<Sky, [string, string, string]> = {
  dawn: ['#2b3f7a', '#e59a7a', '#ffd9a0'],
  day: ['#3f7fd0', '#7fb6ea', '#cfe6f8'],
  evening: ['#141c46', '#3d3f86', '#d98a6a'],
  night: ['#070b1e', '#121a3c', '#24305a'],
};

const sky = (ctx: CanvasRenderingContext2D, w: number, s: Sky): void => {
  const [a, b, c] = SKIES[s];
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, a);
  g.addColorStop(0.62, b);
  g.addColorStop(1, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, GROUND);
  if (s === 'night' || s === 'evening') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 70; i++) {
      const x = hash(i) * w, y = hash(i + 100) * GROUND * (s === 'night' ? 0.7 : 0.4);
      ctx.fillRect(x, y, 2.5, 2.5);
    }
  }
  if (s === 'day') {
    ctx.fillStyle = '#fff4c8';
    ctx.beginPath();
    ctx.arc(1700, 110, 48, 0, TAU);
    ctx.fill();
    cloud(ctx, 520, 120, 1);
    cloud(ctx, 1240, 90, 0.8);
  }
};

const cloud = (ctx: CanvasRenderingContext2D, x: number, y: number, k: number): void => {
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(x, y, 34 * k, 0, TAU);
  ctx.arc(x + 44 * k, y - 14 * k, 42 * k, 0, TAU);
  ctx.arc(x + 92 * k, y, 32 * k, 0, TAU);
  ctx.fill();
  ctx.fillRect(x, y, 92 * k, 30 * k);
};

/** Echo's mark: concentric rings, with a bright centre. */
export const echoMark = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha = 1): void => {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
  g.addColorStop(0, 'rgba(120, 180, 255, 0.55)');
  g.addColorStop(1, 'rgba(120, 180, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#9fc8ff';
  for (let i = 1; i <= 3; i++) {
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.beginPath();
    ctx.arc(x, y, (r * i) / 3, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = '#dff0ff';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.14, 0, TAU);
  ctx.fill();
  ctx.restore();
};

const farCity = (ctx: CanvasRenderingContext2D, w: number, s: Sky, echo: boolean): void => {
  const night = s === 'night' || s === 'evening';
  ctx.fillStyle = night ? '#1b2448' : s === 'dawn' ? '#6a6a9a' : '#8fb0d6';
  for (let i = 0; i < 26; i++) {
    const bw = 40 + hash(i + 7) * 60, bh = 60 + hash(i + 31) * 150, x = (i / 26) * w + hash(i) * 20;
    ctx.fillRect(x, GROUND - 40 - bh, bw, bh + 40);
    if (echo) {
      ctx.fillStyle = 'rgba(110, 170, 255, 0.85)';
      for (let k = 0; k < 6; k++) if (hash(i * 9 + k) > 0.35) ctx.fillRect(x + 8 + (k % 2) * (bw / 2), GROUND - 30 - bh + 14 + Math.floor(k / 2) * 26, 10, 10);
      ctx.fillStyle = night ? '#1b2448' : '#8fb0d6';
    }
  }
  if (echo) {
    echoMark(ctx, 1760, 150, 80, 0.9);
    echoMark(ctx, 1560, 210, 46, 0.7);
  }
};

type Window = 'echo' | 'warm' | 'dark';

const windowAt = (i: number, st: Street): Window => {
  const v = hash(i * 3.7 + 11);
  return v < st.echo ? 'echo' : v < st.echo + st.warm ? 'warm' : 'dark';
};

const paintWindow = (ctx: CanvasRenderingContext2D, x: number, y: number, ww: number, wh: number, kind: Window, s: Sky, talker: boolean, i: number): void => {
  const day = s === 'day' || s === 'dawn';
  if (kind === 'echo') {
    const g = ctx.createRadialGradient(x + ww / 2, y + wh / 2, 2, x + ww / 2, y + wh / 2, ww);
    g.addColorStop(0, '#bfe0ff');
    g.addColorStop(0.5, ECHO);
    g.addColorStop(1, '#2a4fb0');
    ctx.fillStyle = g;
  } else if (kind === 'warm') ctx.fillStyle = WARM;
  else ctx.fillStyle = day ? '#a9c4e2' : '#1c2440';
  ctx.fillRect(x, y, ww, wh);
  if (talker && kind !== 'dark') {
    // one or two heads and shoulders against the light
    ctx.fillStyle = kind === 'echo' ? '#1a2c66' : '#7a4a2a';
    const two = hash(i + 3) > 0.45;
    const heads = two ? [x + ww * 0.32, x + ww * 0.68] : [x + ww / 2];
    for (const hx of heads) {
      ctx.beginPath();
      ctx.arc(hx, y + wh * 0.5, ww * 0.13, 0, TAU);
      ctx.fill();
      roundRect(ctx, hx - ww * 0.17, y + wh * 0.66, ww * 0.34, wh * 0.34, 8);
      ctx.fill();
    }
  }
};

const block = (ctx: CanvasRenderingContext2D, x: number, top: number, bw: number, cols: number, rows: number, st: Street, seed: number, colour: string): void => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, top, bw, GROUND - top);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x, top, bw, 12);
  const pad = bw * 0.1, gx = (bw - pad * 2) / cols, gy = (GROUND - top - 60) / rows;
  const ww = gx * 0.62, wh = gy * 0.62;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = seed + r * cols + c;
      paintWindow(ctx, x + pad + c * gx + (gx - ww) / 2, top + 34 + r * gy, ww, wh, windowAt(i, st), st.sky, !!st.talkers && hash(i + 50) > 0.4, i);
    }
  }
};

/** A child: a round head over a rounded body. `x, y` is where the feet touch the ground. */
const figure = (ctx: CanvasRenderingContext2D, x: number, y: number, k: number, colour: string, o: { earpiece?: boolean; wave?: boolean; down?: boolean; walk?: boolean } = {}): void => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 7, 0, 0, TAU);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#2a2f4a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -40);
  ctx.lineTo(o.walk ? -16 : -8, -4);
  ctx.moveTo(7, -40);
  ctx.lineTo(o.walk ? 16 : 8, -4);
  ctx.stroke();
  // body
  ctx.fillStyle = colour;
  roundRect(ctx, -18, -92, 36, 56, 14);
  ctx.fill();
  // arms
  ctx.strokeStyle = colour;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-16, -82);
  ctx.lineTo(-24, -50);
  ctx.moveTo(16, -82);
  if (o.wave) ctx.lineTo(32, -118);
  else ctx.lineTo(24, -50);
  ctx.stroke();
  // head
  ctx.fillStyle = '#e8b998';
  ctx.beginPath();
  ctx.arc(o.down ? 4 : 0, o.down ? -102 : -108, 17, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a2a2a';
  ctx.beginPath();
  ctx.arc(o.down ? 4 : 0, o.down ? -108 : -114, 17, Math.PI, TAU);
  ctx.fill();
  if (o.earpiece) {
    ctx.fillStyle = '#8fd0ff';
    ctx.shadowColor = '#8fd0ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(-15, -106, 5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
};

const tree = (ctx: CanvasRenderingContext2D, x: number, s: Sky): void => {
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(x - 10, GROUND - 120, 20, 120);
  ctx.fillStyle = s === 'night' ? '#1d4a3c' : s === 'evening' ? '#2a5a48' : '#3f9a6a';
  for (const [dx, dy, r] of [[0, -170, 70], [-50, -130, 52], [52, -128, 54]] as const) {
    ctx.beginPath();
    ctx.arc(x + dx, GROUND + dy, r, 0, TAU);
    ctx.fill();
  }
};

const park = (ctx: CanvasRenderingContext2D, st: Street): void => {
  // grass
  ctx.fillStyle = st.sky === 'night' ? '#1a3a30' : st.sky === 'evening' ? '#24503f' : '#5cbf7f';
  roundRect(ctx, 520, GROUND - 14, 560, 40, 18);
  ctx.fill();
  tree(ctx, 590, st.sky);
  // swings
  ctx.strokeStyle = '#d0d8e8';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(740, GROUND);
  ctx.lineTo(780, GROUND - 170);
  ctx.lineTo(900, GROUND - 170);
  ctx.lineTo(940, GROUND);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const sx of [810, 870]) {
    ctx.beginPath();
    ctx.moveTo(sx, GROUND - 170);
    ctx.lineTo(sx, GROUND - 60);
    ctx.stroke();
    ctx.fillStyle = '#e56b6f';
    ctx.fillRect(sx - 14, GROUND - 62, 28, 7);
  }
  // bench
  ctx.fillStyle = '#7a5a40';
  ctx.fillRect(970, GROUND - 46, 90, 10);
  ctx.fillRect(975, GROUND - 36, 8, 36);
  ctx.fillRect(1047, GROUND - 36, 8, 36);
  // children: on the swings first, then on the grass
  const spots: [number, number][] = [[810, GROUND - 44], [670, GROUND + 14], [1010, GROUND - 30], [870, GROUND - 44], [730, GROUND + 18], [960, GROUND + 20]];
  for (let i = 0; i < Math.min(st.park, spots.length); i++) {
    const [px, py] = spots[i]!;
    figure(ctx, px, py, 0.95, CLOTHES[i % CLOTHES.length]!, { wave: i === 1 });
  }
};

const sign = (ctx: CanvasRenderingContext2D, cx: number, y: number, text: string, colour: string, size = 34): void => {
  ctx.font = font(700, size);
  const tw = ctx.measureText(text).width + size * 1.1;
  ctx.fillStyle = '#10162c';
  roundRect(ctx, cx - tw / 2, y - size * 0.8, tw, size * 1.6, 10);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - tw / 2, y - size * 0.8, tw, size * 1.6, 10);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 1);
  ctx.textAlign = 'left';
};

const club = (ctx: CanvasRenderingContext2D, st: Street): void => {
  const x = 1130, top = 380, bw = 430;
  const lit = st.club !== 'closed';
  ctx.fillStyle = '#c86b4f';
  ctx.fillRect(x, top, bw, GROUND - top);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(x - 10, top - 14, bw + 20, 18);
  if (st.mural) {
    // a mural going up on the wall: stripes of paint and a half-finished sun
    const cols = ['#f6d06f', '#6fcf97', '#7a9cdb', '#e56b6f'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x + 20 + i * 26, top + 30, 22, 150);
    });
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x + 70, top + 60, 30, Math.PI, TAU);
    ctx.fill();
  }
  // two big windows either side of the door
  const winFill = lit ? (st.club === 'busy' ? '#ffd27a' : WARM) : st.sky === 'day' ? '#7d8fa8' : '#1c2440';
  for (const wx of [x + 140, x + 330]) {
    ctx.fillStyle = winFill;
    ctx.fillRect(wx - 60, top + 50, 120, 90);
    if (st.club === 'busy' || st.club === 'open') {
      ctx.fillStyle = '#7a4a2a';
      const n = st.club === 'busy' ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const hx = wx - 36 + k * 36 + (n === 1 ? 36 : 0);
        ctx.beginPath();
        ctx.arc(hx, top + 100, 11, 0, TAU);
        ctx.fill();
        roundRect(ctx, hx - 14, top + 112, 28, 28, 6);
        ctx.fill();
      }
      if (st.club === 'busy') {
        ctx.fillStyle = '#5a3420';
        ctx.fillRect(wx - 56, top + 128, 112, 10);
      }
    }
  }
  // the door
  const dx = x + bw / 2 - 40;
  ctx.fillStyle = lit ? '#ffe2a8' : '#2a2238';
  ctx.fillRect(dx + (lit ? 0 : 0), GROUND - 140, 80, 140);
  if (!lit) {
    ctx.fillStyle = '#4a3e5a';
    ctx.fillRect(dx + 6, GROUND - 134, 68, 134);
  }
  sign(ctx, x + bw / 2, top + 6, st.sign, lit ? '#ffd98a' : '#b9c2d8', 30);
  if (st.cutHours) sign(ctx, dx + 40, GROUND - 175, 'Closed Saturdays', BAD, 24);
};

const lab = (ctx: CanvasRenderingContext2D): void => {
  const x = 1600, top = 300, bw = 290;
  ctx.fillStyle = '#e8eef8';
  ctx.fillRect(x, top, bw, GROUND - top);
  ctx.fillStyle = '#9fb7d8';
  for (let r = 0; r < 4; r++) ctx.fillRect(x + 22, top + 40 + r * 64, bw - 44, 34);
  // a chart on the roof, climbing, under a magnifying glass
  ctx.fillStyle = '#10162c';
  roundRect(ctx, x + 20, top - 170, 250, 150, 12);
  ctx.fill();
  ctx.strokeStyle = GOOD;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 44, top - 44);
  ctx.lineTo(x + 104, top - 74);
  ctx.lineTo(x + 158, top - 64);
  ctx.lineTo(x + 240, top - 142);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(x + 150, top - 98, 54, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 190, top - 58);
  ctx.lineTo(x + 232, top - 16);
  ctx.stroke();
  ctx.lineCap = 'butt';
};

const street = (ctx: CanvasRenderingContext2D, w: number, st: Street): void => {
  sky(ctx, w, st.sky);
  if (st.echoSun) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, GROUND - 40);
    ctx.clip();
    echoMark(ctx, 960, 440, 230);
    ctx.restore();
  }
  farCity(ctx, w, st.sky, !!st.farEcho);
  // the pavement
  ctx.fillStyle = st.sky === 'night' ? '#2a3048' : st.sky === 'evening' ? '#4a4c6a' : '#b8c2d0';
  ctx.fillRect(0, GROUND, w, PIC_H - GROUND);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, GROUND + 70, w, 6);
  block(ctx, 70, 170, 400, 4, 6, st, 0, st.sky === 'day' ? '#6d7fa8' : '#3a4670');
  park(ctx, st);
  club(ctx, st);
  if (st.right === 'lab') lab(ctx);
  else block(ctx, 1610, 300, 270, 3, 4, st, 40, st.sky === 'day' ? '#8a7aa8' : '#463a66');
  if (st.route) {
    // a long way round: a dotted bus route from the club to a little house far off at the edge of town
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 6;
    ctx.setLineDash([4, 18]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1400, GROUND + 40);
    ctx.bezierCurveTo(1560, GROUND + 150, 1640, GROUND + 40, 1770, GROUND + 110);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#d8c0a0';
    ctx.fillRect(1780, GROUND + 70, 90, 66);
    ctx.fillStyle = '#9a5a4a';
    ctx.beginPath();
    ctx.moveTo(1768, GROUND + 72);
    ctx.lineTo(1825, GROUND + 30);
    ctx.lineTo(1882, GROUND + 72);
    ctx.fill();
    ctx.fillStyle = WARM;
    ctx.fillRect(1808, GROUND + 88, 34, 28);
  }
  if (st.club === 'queue') {
    for (let i = 0; i < 7; i++) figure(ctx, 1290 - i * 76, GROUND + 70 + (i % 2) * 8, 1.0, CLOTHES[(i + 2) % CLOTHES.length]!, { down: i > 3 });
    sign(ctx, 1345, GROUND - 175, 'Waiting list: full', BAD, 26);
  }
  if (st.walker) figure(ctx, 1240, GROUND + 80, 1.15, '#7a9cdb', { earpiece: true, walk: true });
  if (st.greeter) figure(ctx, 1345, GROUND + 6, 1.05, '#f6d06f', { wave: true });
  if (st.group) {
    const gx = st.group === 'apart' ? 420 : 520;
    figure(ctx, gx, GROUND + 120, 1.15, CLOTHES[0]!);
    figure(ctx, gx + 72, GROUND + 124, 1.15, CLOTHES[1]!);
    figure(ctx, gx + 144, GROUND + 118, 1.15, CLOTHES[3]!, { wave: st.group === 'together' });
    figure(ctx, st.group === 'apart' ? gx + 360 : gx + 216, GROUND + 124, 1.15, CLOTHES[5]!, { down: st.group === 'apart' });
  }
};

/** A speech bubble from Echo, a gentle nudge. */
const bubble = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void => {
  ctx.font = font(600, 30);
  const tw = ctx.measureText(text).width + 50;
  ctx.fillStyle = '#eaf3ff';
  roundRect(ctx, x, y, tw, 64, 30);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 60);
  ctx.lineTo(x + 20, y + 96);
  ctx.lineTo(x + 76, y + 60);
  ctx.fill();
  ctx.fillStyle = '#1a3a8a';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 25, y + 33);
};

const timeline = (ctx: CanvasRenderingContext2D, x: number, y: number): void => {
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 460, y);
  ctx.stroke();
  ['Test', 'Learn', 'Improve'].forEach((label, i) => {
    const cx = x + 30 + i * 200;
    ctx.fillStyle = '#10162c';
    ctx.beginPath();
    ctx.arc(cx, y, 30, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = GOOD;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 13, y);
    ctx.lineTo(cx - 3, y + 11);
    ctx.lineTo(cx + 15, y - 11);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = font(600, 28);
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, y + 58);
    ctx.textAlign = 'left';
  });
};

const calendar = (ctx: CanvasRenderingContext2D, x: number, y: number): void => {
  ['2081', '2082', '2083'].forEach((year, i) => {
    ctx.save();
    ctx.translate(x + i * 120, y + i * 26);
    ctx.rotate(-0.12 + i * 0.1);
    ctx.globalAlpha = 0.55 + i * 0.2;
    ctx.fillStyle = '#f2f6ff';
    roundRect(ctx, 0, 0, 150, 170, 12);
    ctx.fill();
    ctx.fillStyle = '#e56b6f';
    ctx.fillRect(0, 0, 150, 40);
    ctx.fillStyle = '#1a2240';
    ctx.font = font(700, 38);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(year, 75, 106);
    ctx.restore();
  });
};

/** The close-up of the community centre for Option B: a group round a table, and a smaller Echo mark on the door. */
const centre = (ctx: CanvasRenderingContext2D, w: number): void => {
  sky(ctx, w, 'day');
  ctx.fillStyle = '#b8c2d0';
  ctx.fillRect(0, GROUND, w, PIC_H - GROUND);
  const x = 260, top = 120, bw = 1400;
  ctx.fillStyle = '#c86b4f';
  ctx.fillRect(x, top, bw, GROUND - top);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(x - 16, top - 22, bw + 32, 26);
  sign(ctx, x + bw / 2, top + 50, 'Community Centre', '#ffd98a', 46);
  // the big window, and the group inside it
  const wx = x + 90, wy = top + 130, ww = 860, wh = 330;
  ctx.fillStyle = '#ffd88f';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#6a4630';
  ctx.fillRect(wx + 130, wy + 240, 600, 22);
  for (let i = 0; i < 5; i++) figure(ctx, wx + 190 + i * 120, wy + 300, 1.1, CLOTHES[i]!, { wave: i === 2 });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(wx + 300, wy + 226, 70, 14);
  ctx.fillRect(wx + 460, wy + 226, 50, 14);
  ctx.strokeStyle = '#e8eef8';
  ctx.lineWidth = 10;
  ctx.strokeRect(wx, wy, ww, wh);
  // the door, with Echo's mark small on it
  const dx = x + 1060, dw = 230;
  ctx.fillStyle = '#2d4a7a';
  ctx.fillRect(dx, GROUND - 340, dw, 340);
  echoMark(ctx, dx + dw / 2, GROUND - 250, 46);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(dx + dw - 30, GROUND - 160, 10, 0, TAU);
  ctx.fill();
};

const STREETS: Partial<Record<SlideArt, Street>> = {
  title: { sky: 'dawn', echo: 0.08, warm: 0.3, park: 2, club: 'open', sign: 'Youth Club', echoSun: true },
  expand: { sky: 'evening', echo: 0.85, warm: 0.05, park: 0, club: 'open', sign: 'Youth Club' },
  expandBest: { sky: 'evening', echo: 0.55, warm: 0.3, talkers: true, park: 1, club: 'open', sign: 'Chess Club', walker: true, greeter: true },
  expandWorst: { sky: 'day', echo: 0.9, warm: 0, park: 0, club: 'closed', cutHours: true, sign: 'Youth Club', group: 'apart' },
  combinedBest: { sky: 'day', echo: 0.2, warm: 0.15, park: 3, club: 'busy', sign: 'Community Centre', walker: true, greeter: true, mural: true },
  combinedWorst: { sky: 'day', echo: 0.15, warm: 0.1, park: 1, club: 'queue', sign: 'Community Centre', route: true },
  investigate: { sky: 'day', echo: 0.08, warm: 0.05, park: 2, club: 'open', sign: 'Youth Club', right: 'lab' },
  investigateBest: { sky: 'day', echo: 0.4, warm: 0.1, park: 5, club: 'open', sign: 'Youth Club', right: 'lab', group: 'together' },
  investigateWorst: { sky: 'night', echo: 0, warm: 0.12, park: 0, club: 'closed', sign: 'Youth Club', farEcho: true },
};

const LETTER: Partial<Record<SlideArt, 'A' | 'B' | 'C'>> = {
  expand: 'A', expandBest: 'A', expandWorst: 'A',
  combined: 'B', combinedBest: 'B', combinedWorst: 'B',
  investigate: 'C', investigateBest: 'C', investigateWorst: 'C',
};

/** Which pictures have a drawing; the tests check every slide in the script is among them. */
export const SLIDE_ARTS: readonly SlideArt[] = ['title', 'recap', ...(Object.keys(LETTER) as SlideArt[])];

const badge = (ctx: CanvasRenderingContext2D, letter: string, tag?: 'best' | 'worst'): void => {
  ctx.fillStyle = '#10162c';
  ctx.beginPath();
  ctx.arc(110, 104, 66, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#9fd0ff';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = font(700, 80);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 110, 108);
  ctx.textAlign = 'left';
  if (!tag) return;
  const good = tag === 'best';
  const label = good ? '▲  BEST CASE' : '▼  WORST CASE';
  ctx.font = font(700, 34);
  const tw = ctx.measureText(label).width + label.length * 3 + 70;
  ctx.fillStyle = '#10162c';
  roundRect(ctx, 196, 72, tw, 64, 32);
  ctx.fill();
  ctx.strokeStyle = good ? GOOD : BAD;
  ctx.lineWidth = 4;
  roundRect(ctx, 196, 72, tw, 64, 32);
  ctx.stroke();
  ctx.fillStyle = good ? GOOD : BAD;
  spaced(ctx, label, 231, 106, 3);
};

const recap = (ctx: CanvasRenderingContext2D, w: number): void => {
  const g = ctx.createLinearGradient(0, 0, w, PIC_H);
  g.addColorStop(0, '#0f1730');
  g.addColorStop(1, '#1a2a52');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, PIC_H);
  const arts: SlideArt[] = ['expand', 'combinedBest', 'investigate'];
  const colW = 580, gap = 50, picH = Math.round((colW / 1920) * PIC_H), x0 = (w - colW * 3 - gap * 2) / 2;
  arts.forEach((art, i) => {
    const x = x0 + i * (colW + gap), y = 80;
    // the option's picture, small
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, colW, picH);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(colW / 1920, colW / 1920);
    street(ctx, 1920, STREETS[art]!);
    ctx.restore();
    ctx.strokeStyle = 'rgba(190, 215, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, colW, picH);
    // its letter and name
    const letter = 'ABC'[i]!;
    ctx.fillStyle = '#9fd0ff';
    ctx.font = font(700, 110);
    ctx.textBaseline = 'middle';
    const ty = y + picH + 115;
    ctx.fillText(letter, x, ty);
    ctx.fillStyle = '#ffffff';
    ctx.font = font(600, 46);
    const title = FRIDAY.vote.options[i]!.title;
    const words = title.split(', ');
    words.forEach((line, k) => ctx.fillText(line, x + 100, ty + (k - (words.length - 1) / 2) * 54));
    // could help, could go wrong: the same marks for every option
    ctx.font = font(600, 36);
    ctx.fillStyle = GOOD;
    ctx.fillText('▲ could help', x, ty + 175);
    ctx.fillStyle = BAD;
    ctx.fillText('▼ could go wrong', x + 260, ty + 175);
  });
};

/** Paints one slide's picture into the top `770` pixels of a 1920-wide canvas; the caption bar goes below it. */
export const drawSlide = (ctx: CanvasRenderingContext2D, w: number, art: SlideArt, tag?: 'best' | 'worst'): void => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, PIC_H);
  ctx.clip();
  if (art === 'recap') recap(ctx, w);
  else if (art === 'combined') centre(ctx, w);
  else street(ctx, w, STREETS[art]!);
  if (art === 'expand') echoMark(ctx, 1000, 190, 120);
  if (art === 'expandBest') bubble(ctx, 470, 190, 'How was your day?');
  if (art === 'investigateBest') {
    timeline(ctx, 620, 150);
    bubble(ctx, 1240, 170, 'Go meet your friends!');
  }
  if (art === 'investigateWorst') {
    calendar(ctx, 640, 90);
    // one child alone at a dark window, lit only by the city across the water
    ctx.fillStyle = '#5a6ea8';
    ctx.fillRect(150, 400, 130, 100);
    ctx.fillStyle = '#0c1020';
    ctx.beginPath();
    ctx.arc(215, 444, 20, 0, TAU);
    ctx.fill();
    roundRect(ctx, 189, 466, 52, 34, 8);
    ctx.fill();
  }
  ctx.restore();
  const letter = LETTER[art];
  if (letter) badge(ctx, letter, tag);
};

export const SLIDE_PICTURE_HEIGHT = PIC_H;
