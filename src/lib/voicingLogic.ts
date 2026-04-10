import type { ValidString } from "./fretboard";
import { getNoteAtLocation } from "./fretboard";
import type { Note, ChordType, IntervalDegree } from "./musicTheory";
import { getChordTones, getIntervalBetween } from "./musicTheory";

export interface VoicingNote {
  stringNum: ValidString;
  fret: number;
  note: Note;
  interval: IntervalDegree;
}

export type Voicing = VoicingNote[];

/**
 * Find all valid (playable) voicings for a chord on specific strings.
 * Playability rules:
 * 1. One note per string.
 * 2. Fret spread (max - min) <= 4 (ignoring open strings).
 */
export const findValidVoicings = (
  root: Note,
  chordType: ChordType,
  activeStrings: ValidString[],
  targetRootString: ValidString | null,
  fretCount: number = 15,
  allowOpenStrings: boolean = false
): Voicing[] => {
  const tones = getChordTones(root, chordType);
  if (tones.length === 0 || activeStrings.length === 0) return [];

  // 1. Get all possible notes for each string indexed by string number
  const candidatesPerString: Record<number, VoicingNote[]> = {};
  activeStrings.forEach(s => {
    candidatesPerString[s] = [];
    for (let f = 0; f <= fretCount; f++) {
      if (!allowOpenStrings && f === 0) continue; // Skip open strings if not allowed
      
      const n = getNoteAtLocation(s, f);
      if (tones.includes(n)) {
        candidatesPerString[s].push({
          stringNum: s,
          fret: f,
          note: n,
          interval: getIntervalBetween(root, n)
        });
      }
    }
  });

  // 2. Recursively find combinations that cover all chord intervals exactly once
  // or at least have one note per string that are all part of the chord.
  // Note: Standard triads/tetrads on adjacent strings usually use one note per string.
  
  const results: Voicing[] = [];
  const sortedStrings = [...activeStrings].sort((a, b) => b - a); // Low to high pitch strings usually
  
  const findCombinations = (stringIdx: number, currentVoicing: Voicing) => {
    if (stringIdx === sortedStrings.length) {
      // Check if all intervals are represented (for triads/tetrads where strings matches tone count)
      const intervals = new Set(currentVoicing.map(v => v.interval));
      const requiredIntervals = tones.length;
      
      // If we have 3 strings and a 3-note chord, we want them to be distinct intervals usually
      // However, some voicings have doublings. For triads on 3 strings, we usually want R, 3, 5.
      if (intervals.size === Math.min(activeStrings.length, tones.length)) {
        if (isValidVoicing(currentVoicing, targetRootString)) {
          results.push([...currentVoicing]);
        }
      }
      return;
    }

    const currentString = sortedStrings[stringIdx];
    candidatesPerString[currentString].forEach(candidate => {
      findCombinations(stringIdx + 1, [...currentVoicing, candidate]);
    });
  };

  const isValidVoicing = (voicing: Voicing, targetRoot: ValidString | null): boolean => {
    const activeV = voicing.filter(v => v.fret > 0); // Only pressed notes
    
    // Fret spread check: limit to 4-fret span (e.g., 2, 3, 4, 5 is OK)
    if (activeV.length > 0) {
      const frets = activeV.map(v => v.fret);
      const minF = Math.min(...frets);
      const maxF = Math.max(...frets);
      if (maxF - minF > 3) return false; 
    }

    // String span check: limit to 4-string span (e.g., strings 1 to 4 is OK, 1 to 5 is NOT)
    const strings = voicing.map(v => v.stringNum);
    const minS = Math.min(...strings);
    const maxS = Math.max(...strings);
    if (maxS - minS > 3) return false;

    // Target root constraint
    if (targetRoot !== null) {
      const rootOnTarget = voicing.find(v => v.stringNum === targetRoot && v.interval === "1");
      if (!rootOnTarget) return false;
    }

    return true;
  };

  findCombinations(0, []);

  // Sort by fret position
  return results.sort((a, b) => {
    const minA = Math.min(...a.map(v => v.fret));
    const minB = Math.min(...b.map(v => v.fret));
    return minA - minB;
  });
};
