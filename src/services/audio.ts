/**
 * English text-to-speech via the Web Speech API (no paid services, no keys).
 *  - waits for the voice list (voiceschanged)
 *  - picks an English voice (en-US / en-GB), never a Hebrew voice by default
 *  - cancels the previous utterance before speaking
 *  - speak() resolves `true` only when the utterance really ended, so a
 *    failed play is never counted as a play in exam mode
 */

export type Rate = 0.75 | 0.9 | 1;

let voices: SpeechSynthesisVoice[] = [];
let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;
let preferredURI: string | undefined;
let speaking = false;
const listeners = new Set<(speaking: boolean) => void>();

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && !!window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function';
}

function setSpeaking(v: boolean) {
  speaking = v;
  listeners.forEach((l) => l(v));
}

export function onSpeakingChange(fn: (speaking: boolean) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function isSpeaking() {
  return speaking;
}

export function loadVoices(timeoutMs = 2500): Promise<SpeechSynthesisVoice[]> {
  if (!ttsSupported()) return Promise.resolve([]);
  if (voicesReady) return voicesReady;
  voicesReady = new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const done = () => {
      voices = synth.getVoices();
      if (voices.length) resolve(voices);
    };
    done();
    if (voices.length) return;
    const handler = () => {
      done();
      if (voices.length) synth.removeEventListener?.('voiceschanged', handler);
    };
    synth.addEventListener?.('voiceschanged', handler);
    setTimeout(() => {
      voices = synth.getVoices();
      resolve(voices);
    }, timeoutMs);
  });
  // re-try later if no voices were found (some browsers load them lazily)
  voicesReady.then((v) => {
    if (!v.length) voicesReady = null;
  });
  return voicesReady;
}

export function englishVoices(): SpeechSynthesisVoice[] {
  return voices
    .filter((v) => /^en([-_]|$)/i.test(v.lang))
    .sort((a, b) => score(b) - score(a));
}

function score(v: SpeechSynthesisVoice): number {
  let s = 0;
  if (/en[-_]US/i.test(v.lang)) s += 3;
  if (/en[-_]GB/i.test(v.lang)) s += 2.5;
  if (v.localService) s += 1;
  if (/google|samantha|daniel|karen|serena|microsoft (aria|jenny|guy|libby|sonia)|natural/i.test(v.name)) s += 2;
  if (/compact|novelty|whisper|bad|bells|zarvox|trinoids|albert|bubbles|cellos|organ|boing|jester|superstar/i.test(v.name)) s -= 5;
  return s;
}

export function setPreferredVoice(uri: string | undefined) {
  preferredURI = uri;
}

export function pickVoice(index = 0): SpeechSynthesisVoice | null {
  const en = englishVoices();
  if (!en.length) return null;
  if (index === 0 && preferredURI) {
    const pref = en.find((v) => v.voiceURI === preferredURI);
    if (pref) return pref;
  }
  if (index > 0) {
    // second voice for dialogues: prefer a different voice name
    const first = pickVoice(0);
    const other = en.find((v) => v !== first);
    return other ?? first;
  }
  return en[0];
}

export function hasEnglishVoice(): boolean {
  return englishVoices().length > 0;
}

export function stop() {
  scriptRun++;
  if (!ttsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
  setSpeaking(false);
}

export interface SpeakOptions {
  rate?: number;
  voiceIndex?: number;
  pitch?: number;
}

let token = 0;
let scriptRun = 0;

/** speak one text. Resolves true when it finished, false when it failed/was cancelled */
export async function speak(text: string, opts: SpeakOptions = {}): Promise<boolean> {
  if (!ttsSupported() || !text.trim()) return false;
  await loadVoices();
  const voice = pickVoice(opts.voiceIndex ?? 0);
  if (!voice) return false; // never read English with a Hebrew voice
  const synth = window.speechSynthesis;
  synth.cancel();
  const my = ++token;
  return new Promise<boolean>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = opts.rate ?? 0.9;
    u.pitch = opts.pitch ?? 1;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      if (my === token) setSpeaking(false);
      resolve(ok);
    };
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    // safety net: some engines never fire onend
    const guard = setTimeout(() => finish(true), Math.max(4000, text.length * 120 / (u.rate || 1)));
    setSpeaking(true);
    try {
      synth.speak(u);
      // Chrome sometimes needs resume() after cancel()
      synth.resume?.();
    } catch {
      finish(false);
    }
  });
}

export interface ScriptLine {
  text: string;
  speaker?: string;
}

/**
 * Read a passage / dialogue line by line. Dialogue speakers alternate
 * between two voices when available (or two pitches with one voice).
 * Calls onLine(index) before each line. Resolves true if all lines finished.
 */
export async function speakScript(
  lines: ScriptLine[],
  rate: number,
  onLine?: (i: number) => void,
): Promise<boolean> {
  const speakers = [...new Set(lines.map((l) => l.speaker).filter(Boolean))] as string[];
  const twoVoices = englishVoices().length > 1;
  const run = ++scriptRun;
  for (let i = 0; i < lines.length; i++) {
    if (run !== scriptRun) return false;
    onLine?.(i);
    const l = lines[i];
    const sIdx = l.speaker ? speakers.indexOf(l.speaker) : 0;
    const ok = await speak(l.text, {
      rate,
      voiceIndex: twoVoices ? sIdx % 2 : 0,
      pitch: !twoVoices && sIdx % 2 === 1 ? 1.25 : 1,
    });
    if (!ok || run !== scriptRun) return false;
    await new Promise((r) => setTimeout(r, l.speaker ? 450 : 250));
    if (run !== scriptRun) return false;
  }
  onLine?.(-1);
  return true;
}

/** cancel a running script */
export function stopScript() {
  stop();
}

/* ------------------------------ sound effects ------------------------------ */

let ctx: AudioContext | null = null;
export function chime(kind: 'success' | 'error' | 'complete') {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    const notes = kind === 'success' ? [660, 880] : kind === 'complete' ? [523, 659, 784, 1046] : [330, 262];
    const now = ctx.currentTime;
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = kind === 'error' ? 'sine' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(kind === 'error' ? 0.05 : 0.08, now + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.22);
      o.connect(g).connect(ctx!.destination);
      o.start(now + i * 0.09);
      o.stop(now + i * 0.09 + 0.25);
    });
  } catch {
    /* audio not available – ignore */
  }
}
