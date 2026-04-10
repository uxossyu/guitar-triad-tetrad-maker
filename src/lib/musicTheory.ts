export const NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;
export type Note = typeof NOTES[number];

export const NOTE_INDEX_MAP: Record<Note, number> = {
  "C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5,
  "Gb": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11
};

export type IntervalDegree = "1" | "b2" | "2" | "b3" | "3" | "4" | "b5" | "5" | "#5" | "6" | "b7" | "7";

export const INTERVAL_SEMITONES: Record<IntervalDegree, number> = {
  "1": 0,
  "b2": 1,
  "2": 2,
  "b3": 3,
  "3": 4,
  "4": 5,
  "b5": 6,
  "5": 7,
  "#5": 8,
  "6": 9,
  "b7": 10,
  "7": 11,
};

export type ChordType = 
  // Triads
  | "Major" | "Minor" | "Diminished" | "Augmented" | "sus2" | "sus4"
  // Tetrads
  | "Maj7" | "m7" | "7" | "m7b5" | "dim7" | "mMaj7" | "aug7" | "augMaj7"
  // Special strings/Custom formats
  | "Custom";

export const CHORD_INTERVALS: Record<Exclude<ChordType, "Custom">, IntervalDegree[]> = {
  // Triads
  Major: ["1", "3", "5"],
  Minor: ["1", "b3", "5"],
  Diminished: ["1", "b3", "b5"],
  Augmented: ["1", "3", "#5"],
  sus2: ["1", "2", "5"],
  sus4: ["1", "4", "5"],
  
  // Tetrads
  Maj7: ["1", "3", "5", "7"],
  m7: ["1", "b3", "5", "b7"],
  "7": ["1", "3", "5", "b7"],
  m7b5: ["1", "b3", "b5", "b7"],
  dim7: ["1", "b3", "b5", "6"], // dim7(bb7) is enharmonically major 6
  mMaj7: ["1", "b3", "5", "7"],
  aug7: ["1", "3", "#5", "b7"],
  augMaj7: ["1", "3", "#5", "7"],
};

/**
 * Get the note that is `semitones` above `root`
 */
export const getNoteFromInterval = (root: Note, semitones: number): Note => {
  const rootIndex = NOTE_INDEX_MAP[root];
  let targetIndex = (rootIndex + semitones) % 12;
  if (targetIndex < 0) targetIndex += 12;
  return NOTES[targetIndex];
};

/**
 * Get chord tones (Note[]) for a given root and chord type
 */
export const getChordTones = (root: Note, type: ChordType, customIntervals?: IntervalDegree[]): Note[] => {
  const intervals = type === "Custom" && customIntervals ? customIntervals : CHORD_INTERVALS[type as Exclude<ChordType, "Custom">];
  
  if (!intervals) return [];

  return intervals.map(interval => {
    const semitones = INTERVAL_SEMITONES[interval];
    return getNoteFromInterval(root, semitones);
  });
};

/**
 * Determine the interval degree between a root note and a target note.
 * Note: This returns a generic enharmonic equivalent in semitones logic, 
 * might need context for b3 vs #2, but defaults to flats for simplicity.
 */
export const getIntervalBetween = (root: Note, target: Note): IntervalDegree => {
  const rootIdx = NOTE_INDEX_MAP[root];
  const targetIdx = NOTE_INDEX_MAP[target];
  
  let diff = (targetIdx - rootIdx) % 12;
  if (diff < 0) diff += 12;

  const entry = Object.entries(INTERVAL_SEMITONES).find(([_, semi]) => semi === diff);
  return (entry ? entry[0] : "1") as IntervalDegree;
};
