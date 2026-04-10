import type { Note } from "./musicTheory";
import { getNoteFromInterval } from "./musicTheory";

export const FRET_COUNT = 15;

// Standard tuning notes for open strings
// 1 = High E, 6 = Low E
export const STANDARD_TUNING: Record<number, Note> = {
  1: "E",
  2: "B",
  3: "G",
  4: "D",
  5: "A",
  6: "E",
};

export type ValidString = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Get the note at a specific string and fret
 */
export const getNoteAtLocation = (stringNum: ValidString, fretNum: number): Note => {
  const openNote = STANDARD_TUNING[stringNum];
  return getNoteFromInterval(openNote, fretNum);
};

export type TriadStringGroup = [ValidString, ValidString, ValidString];
export type TetradStringGroup = [ValidString, ValidString, ValidString, ValidString];
export type StringGroup = TriadStringGroup | TetradStringGroup;

// Standard adjacent string groups
export const TRIAD_GROUPS: TriadStringGroup[] = [
  [1, 2, 3],
  [2, 3, 4],
  [3, 4, 5],
  [4, 5, 6],
];

export const TETRAD_GROUPS: TetradStringGroup[] = [
  [1, 2, 3, 4],
  [2, 3, 4, 5],
  [3, 4, 5, 6],
];

/**
 * Find all positions of a note on a specific string up to maxFret
 */
export const findNotePositionsOnString = (note: Note, stringNum: ValidString, maxFret: number = FRET_COUNT): number[] => {
  const positions: number[] = [];
  for (let fret = 0; fret <= maxFret; fret++) {
    if (getNoteAtLocation(stringNum, fret) === note) {
      positions.push(fret);
    }
  }
  return positions;
};
