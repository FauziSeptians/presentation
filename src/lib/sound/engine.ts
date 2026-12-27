/*
 * SOUND ENGINE — sintesis Web Audio, tanpa berkas audio sama sekali.
 * Dipanggil HANYA dari kejadian diskrit (scene berubah, elemen masuk, klik).
 * Default mati: AudioContext baru dibuat setelah pengguna mengaktifkan suara
 * (dan hanya boleh dibuat setelah ada gesture, sesuai kebijakan autoplay).
 *
 * Cara tuning: semua angka volume/frekuensi/durasi ada di konstanta & tabel di
 * bawah; setiap resep diberi komentar bunyinya seperti apa.
 */

export type SoundName =
  | 'sceneForward'
  | 'sceneBackward'
  | 'staggerTick'
  | 'processStep'
  | 'skillComplete'
  | 'galleryTick'
  | 'hover'
  | 'click'
  | 'success'
  | 'error'
  | 'wordmark'
  | 'preload';

/** Batas atas gain master — jangan dinaikkan tanpa alasan (kepatuhan spec). */
const MASTER_GAIN = 0.22;
const PENTATONIC = [587.33, 659.25, 783.99, 880.0, 987.77]; // D5 E5 G5 A5 B5
const SCENE_SOUND_MIN_GAP = 400; // ms — maksimal satu suara scene per 400 ms
const STAGGER_BUDGET = 6; // maksimal tick stagger per scene

type Bus = {
  ctx: AudioContext;
  master: GainNode;
  noise: AudioBuffer;
};

let bus: Bus | null = null;
let enabled = false;
let lastSceneAt = 0;
let tickBudget = STAGGER_BUDGET;

function build(): Bus | null {
  if (typeof window === 'undefined') return null;
  if (bus) return bus;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const ctx = new Ctor();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.ratio.value = 6;
  const master = ctx.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(compressor);
  compressor.connect(ctx.destination);

  // Buffer white noise dibuat sekali; dipakai suara swipe/tick berbasis noise.
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.6), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  bus = { ctx, master, noise };
  return bus;
}

/** Envelope lembut (attack-released): mencegah klik/pop dari mulai mendadak. */
function env(ctx: AudioContext, at: number, attack: number, release: number, peak = 1) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0008, at + attack + release);
  return gain;
}

function tone(
  b: Bus,
  wave: OscillatorType,
  freqFrom: number,
  freqTo: number,
  dur: number,
  gain: number,
  delay = 0
) {
  const { ctx, master } = b;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = wave;
  osc.frequency.setValueAtTime(freqFrom, at);
  if (freqTo !== freqFrom) osc.frequency.exponentialRampToValueAtTime(freqTo, at + dur);
  const g = env(ctx, at, 0.02, dur, gain);
  osc.connect(g);
  g.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.06);
  osc.onended = () => {
    osc.disconnect();
    g.disconnect();
  };
}

/** Noise melewati band-pass yang di-sweep: dipakai untuk "whoosh" swipe scene. */
function whoosh(b: Bus, from: number, to: number, dur: number, gain: number) {
  const { ctx, master, noise } = b;
  const at = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(from, at);
  bp.frequency.exponentialRampToValueAtTime(to, at + dur);
  const g = env(ctx, at, 0.02, dur, gain);
  src.connect(bp);
  bp.connect(g);
  g.connect(master);
  src.start(at);
  src.stop(at + dur + 0.05);
  src.onended = () => {
    src.disconnect();
    bp.disconnect();
    g.disconnect();
  };
}

export function setEnabled(next: boolean) {
  enabled = next;
  if (next) {
    const b = build();
    if (b?.ctx.state === 'suspended') void b.ctx.resume();
  } else {
    void bus?.ctx.suspend();
  }
}

export function isEnabled() {
  return enabled;
}

/** Dipanggil engine saat indeks scene berganti. */
export function resetTickBudget() {
  tickBudget = STAGGER_BUDGET;
}

export function suspend() {
  if (bus && bus.ctx.state === 'running') void bus.ctx.suspend();
}

export function resume() {
  if (bus && enabled && bus.ctx.state === 'suspended') void bus.ctx.resume();
}

export function play(name: SoundName) {
  if (!enabled) return;
  const b = build();
  if (!b) return;
  if (b.ctx.state === 'suspended') void b.ctx.resume();

  switch (name) {
    case 'sceneForward': {
      // "Whoosh" lembut + thump rendah saat scene baru mendarat.
      const now = b.ctx.currentTime * 1000;
      if (now - lastSceneAt < SCENE_SOUND_MIN_GAP) return;
      lastSceneAt = now;
      whoosh(b, 400, 2500, 0.35, 0.5);
      tone(b, 'sine', 90, 45, 0.18, 0.32);
      break;
    }
    case 'sceneBackward':
      // Whoosh terbalik (dari tinggi ke rendah), tanpa thump.
      whoosh(b, 2500, 400, 0.35, 0.45);
      break;
    case 'staggerTick': {
      // Tick pelan; pitch naik mengikuti urutan elemen. Maks 6 per scene.
      if (tickBudget <= 0) return;
      tickBudget -= 1;
      const i = Math.min(PENTATONIC.length - 1, tickBudget);
      tone(b, 'sine', PENTATONIC[i], PENTATONIC[i], 0.05, 0.22);
      break;
    }
    case 'processStep':
      // Empat nada pentatonik naik untuk langkah 01→04.
      PENTATONIC.slice(0, 4).forEach((f, i) => tone(b, 'sine', f, f, 0.35, 0.3, i * 0.16));
      break;
    case 'skillComplete':
      // Blip kecil saat sebuah bar skill selesai.
      tone(b, 'sine', 700, 700, 0.06, 0.25);
      break;
    case 'galleryTick':
      // Tick geser halus saat gambar galeri berganti.
      whoosh(b, 1200, 1600, 0.05, 0.3);
      break;
    case 'hover':
      // Tick sangat pelan saat kursor masuk tombol (volume 0.3×).
      tone(b, 'sine', 1800, 1800, 0.025, 0.09);
      break;
    case 'click':
      // Klik agak lebih dalam saat tombol ditekan.
      tone(b, 'sine', 1100, 1100, 0.045, 0.2);
      break;
    case 'success':
      // Chime dua nada naik saat form terkirim.
      tone(b, 'sine', 880, 880, 0.5, 0.28);
      tone(b, 'sine', 1320, 1320, 0.5, 0.22, 0.14);
      break;
    case 'error':
      // Blip rendah ganda saat form gagal validasi.
      tone(b, 'triangle', 220, 220, 0.07, 0.3);
      tone(b, 'triangle', 220, 220, 0.07, 0.3, 0.12);
      break;
    case 'wordmark':
      // "Boom" rendah saat wordmark footer mendarat.
      tone(b, 'sine', 70, 40, 0.3, 0.34);
      break;
    case 'preload':
      // Sapuan pendek naik saat preloader selesai.
      tone(b, 'sine', 300, 900, 0.4, 0.18);
      break;
  }
}
