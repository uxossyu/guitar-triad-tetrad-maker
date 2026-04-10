import * as Tone from 'tone';

let synth: Tone.PolySynth | null = null;
let isInitialized = false;

// Initialize the audio context and synth on first user interaction
export const initAudio = async () => {
  if (isInitialized) return;
  await Tone.start();
  
  // Use a simple Synth wrapped in a PolySynth to play chords
  synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: {
      type: "triangle" // Slightly softer than square/sawtooth for chords
    },
    envelope: {
      attack: 0.02,
      decay: 0.1,
      sustain: 0.3,
      release: 1
    }
  }).toDestination();
  
  // Lower the volume a bit
  synth.volume.value = -10;
  isInitialized = true;
};

// Map scientific pitch notation correctly
// Standard guitar: Low E is E2, High E is E4.
// Array index corresponds to String (1..6)
const OPEN_STRING_OCTAVES: Record<number, number> = {
  1: 4, // E4
  2: 3, // B3
  3: 3, // G3
  4: 3, // D3
  5: 2, // A2
  6: 2, // E2
};

// Rough approximation to maintain ascending pitches correctly
export const getScientificPitch = (note: string, stringNum: number, fret: number): string => {
  let baseOctave = OPEN_STRING_OCTAVES[stringNum];
  // Simplistic octave calculation based on standard tuning + fret
  // 12 frets = 1 octave up
  const octaveAdjustment = Math.floor((fret + getOpenStringSemitoneOffset(stringNum)) / 12);
  const finalOctave = baseOctave + Math.floor(fret / 12);
  
  // Actually, accurately calculating absolute pitch requires tracking the semitone from C0.
  // We'll keep it simple: String 6 E2 -> open=E2, fret 8=C3.
  // Standard tuning semitones from C0:
  const C0_SEMITONES = {
    "C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "Gb": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11
  };
  
  const openStringNotes = {1: "E", 2: "B", 3: "G", 4: "D", 5: "A", 6: "E"};
  const openNote = openStringNotes[stringNum as keyof typeof openStringNotes];
  const openAbsPitch = C0_SEMITONES[openNote as keyof typeof C0_SEMITONES] + (OPEN_STRING_OCTAVES[stringNum] * 12);
  
  const targetAbsPitch = openAbsPitch + fret;
  const targetOctave = Math.floor(targetAbsPitch / 12);
  
  let cleanNoteName = note.replace("b", "b").replace("#", "#");
  
  return `${cleanNoteName}${targetOctave}`;
};

function getOpenStringSemitoneOffset(stringNum: number) {
  // Just a helper logic if needed, but absolute pitch calc is better
  return 0;
}

export const playNote = async (note: string, stringNum: number, fret: number) => {
  if (!isInitialized) await initAudio();
  if (!synth) return;
  
  const pitch = getScientificPitch(note, stringNum, fret);
  synth.triggerAttackRelease(pitch, "8n");
};

export const playChord = async (notes: {note: string, stringNum: number, fret: number}[]) => {
  if (!isInitialized) await initAudio();
  if (!synth) return;

  // Sort by string number descending (6 to 1, i.e., Low E to High E) for a natural downstroke strum
  const sortedNotes = [...notes].sort((a, b) => b.stringNum - a.stringNum);
  
  const now = Tone.now();
  const STRUM_DELAY = 0.08; // Slightly slower (80ms) for a more relaxed feel

  sortedNotes.forEach((n, idx) => {
    const pitch = getScientificPitch(n.note, n.stringNum, n.fret);
    const startTime = now + (idx * STRUM_DELAY);
    synth?.triggerAttackRelease(pitch, "2n", startTime);
  });
};
