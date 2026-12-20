interface TapVoice {
  wave: OscillatorType;
  notes: readonly number[];
  duration: number;
}

const voices = {
  soundOn: { wave: 'sine', notes: [440, 660], duration: 0.065 },
  portrait: { wave: 'triangle', notes: [260, 350], duration: 0.043 },
  viewWork: { wave: 'triangle', notes: [392, 523], duration: 0.055 },
  resume: { wave: 'sine', notes: [587, 784], duration: 0.052 },
  letsBuild: { wave: 'triangle', notes: [330, 494, 660], duration: 0.047 },
  github: { wave: 'sine', notes: [440, 370], duration: 0.052 },
  linkedin: { wave: 'triangle', notes: [554, 659], duration: 0.04 },
  instagram: { wave: 'sine', notes: [659, 880], duration: 0.046 },
  email: { wave: 'sine', notes: [784, 659], duration: 0.054 },
  workNav: { wave: 'triangle', notes: [315], duration: 0.065 },
  contactNav: { wave: 'triangle', notes: [465], duration: 0.065 },
  replay: { wave: 'sine', notes: [330, 440, 587], duration: 0.045 },
  lightTheme: { wave: 'sine', notes: [523, 698], duration: 0.07 },
  darkTheme: { wave: 'sine', notes: [392, 262], duration: 0.075 },
  expand: { wave: 'triangle', notes: [247, 494], duration: 0.06 },
  collapse: { wave: 'triangle', notes: [375, 250], duration: 0.052 },
  periods: { wave: 'sine', notes: [740], duration: 0.06 },
  selectPeriod: { wave: 'sine', notes: [415, 622], duration: 0.055 },
  retry: { wave: 'triangle', notes: [440, 330, 440], duration: 0.04 },
  contributionsProfile: { wave: 'sine', notes: [660, 880], duration: 0.068 },
  projectPrevious: { wave: 'triangle', notes: [510, 340], duration: 0.05 },
  projectNext: { wave: 'triangle', notes: [340, 510], duration: 0.05 },
  footerGithub: { wave: 'sine', notes: [494, 740], duration: 0.06 },
  footerProjects: { wave: 'triangle', notes: [370, 555], duration: 0.048 },
  backToTop: { wave: 'sine', notes: [294, 392, 587], duration: 0.046 },
  boardPin: { wave: 'sine', notes: [154, 210], duration: 0.034 },
  boardNote: { wave: 'triangle', notes: [530, 435, 620], duration: 0.026 },
  boardHover: { wave: 'sine', notes: [960], duration: 0.018 },
  boardTwang: { wave: 'triangle', notes: [173, 271], duration: 0.035 },
  boardFilter: { wave: 'sine', notes: [385, 580], duration: 0.045 },
} as const satisfies Record<string, TapVoice>;

export type TapSound = keyof typeof voices;

let audio: { context: AudioContext; output: GainNode } | undefined;
let playbackVersion = 0;

function getAudio() {
  if (!audio) {
    const Audio = window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    const output = context.createGain();
    output.connect(context.destination);
    audio = { context, output };
  }
  return audio;
}

export async function playTapSound(sound: TapSound) {
  const version = playbackVersion;
  try {
    const engine = getAudio();
    if (!engine) return;
    const { context, output } = engine;
    if (context.state === 'suspended') await context.resume();
    if (context.state !== 'running' || version !== playbackVersion) return;

    const { wave, notes, duration } = voices[sound];
    const now = context.currentTime;
    output.gain.setValueAtTime(1, now);
    if (sound === 'boardNote' || sound === 'boardPin') {
      const duration = sound === 'boardNote' ? .16 : .075;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const t = i / samples.length;
        const folds = .5 + .5 * Math.cos(t * 26);
        samples[i] = (Math.random() * 2 - 1) * folds * Math.sin(Math.PI * t) * (1 - t) * .12;
      }
      const rustle = context.createBufferSource();
      const band = context.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = sound === 'boardNote' ? 2300 : 1400;
      rustle.buffer = buffer;
      rustle.connect(band);
      band.connect(output);
      rustle.onended = () => { rustle.disconnect(); band.disconnect(); };
      rustle.start(now);
      return;
    }
    notes.forEach((frequency, index) => {
      const start = now + index * duration * 0.7;
      const end = start + duration;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();

      oscillator.type = wave;
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.exponentialRampToValueAtTime(wave === 'sine' ? 0.09 : 0.065, start + 0.005);
      envelope.gain.exponentialRampToValueAtTime(0.001, end);
      oscillator.connect(envelope);
      envelope.connect(output);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(end);
    });
  } catch {
    // Sound is optional when the browser cannot start an audio context.
  }
}

export function muteTapSounds() {
  playbackVersion += 1;
  if (audio) audio.output.gain.setValueAtTime(0, audio.context.currentTime);
}
