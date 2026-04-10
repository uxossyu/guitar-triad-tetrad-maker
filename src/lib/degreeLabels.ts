import type { IntervalDegree } from "./musicTheory";

export type DisplayMode = "note" | "degree" | "key-degree";

/**
 * Maps standard interval degree representation to user-friendly guitar notation
 */
export const INTERVAL_TO_DEGREE_LABEL: Record<IntervalDegree, string> = {
  "1": "R",
  "b2": "b9",
  "2": "9",
  "b3": "b3",
  "3": "3",
  "4": "11", // or 4
  "b5": "b5",
  "5": "5",
  "#5": "#5",
  "6": "13", // or 6
  "b7": "b7",
  "7": "7",
};

/**
 * Helper to display the appropriate label based on the selected mode
 */
export const getLabel = (
  mode: DisplayMode,
  note: string,
  chordRootInterval?: IntervalDegree,
  keyRootInterval?: IntervalDegree
): string => {
  switch (mode) {
    case "note":
      return note;
    case "degree":
      return chordRootInterval ? INTERVAL_TO_DEGREE_LABEL[chordRootInterval] : "?";
    case "key-degree":
        // For simple display relative to the overall key
      return keyRootInterval ? INTERVAL_TO_DEGREE_LABEL[keyRootInterval] : "?";
    default:
      return note;
  }
};
