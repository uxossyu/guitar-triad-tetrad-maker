import React from "react";
import type { Note, ChordType } from "../lib/musicTheory";
import { NOTES, CHORD_INTERVALS } from "../lib/musicTheory";
import type { DisplayMode } from "../lib/degreeLabels";

interface ControlPanelProps {
  selectedRoot: Note;
  setSelectedRoot: (note: Note) => void;
  selectedChordType: ChordType;
  setSelectedChordType: (type: ChordType) => void;
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
  activeStringsCount: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  selectedRoot,
  setSelectedRoot,
  selectedChordType,
  setSelectedChordType,
  displayMode,
  setDisplayMode,
  activeStringsCount,
}) => {
  const CHORD_TYPES: ChordType[] = [
    "Major", "Minor", "Diminished", "Augmented", "sus2", "sus4",
    "Maj7", "m7", "7", "m7b5", "dim7", "mMaj7", "aug7", "augMaj7"
  ];

  const getChordLabel = (type: ChordType) => {
    if (type === "Custom") return type;
    const intervals = CHORD_INTERVALS[type as Exclude<ChordType, "Custom">];
    return `${type} (${intervals.join(" ")})`;
  };

  return (
    <div className="bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-700 w-full max-w-4xl mx-auto flex flex-wrap gap-4 items-end justify-between">
      
      <div className="flex gap-4">
        {/* Root Note Selector */}
        <div className="flex flex-col">
          <label className="text-sm text-gray-400 mb-1 font-semibold">ルート音</label>
          <select 
            value={selectedRoot} 
            onChange={(e) => setSelectedRoot(e.target.value as Note)}
            className="bg-gray-700 text-white border border-gray-600 rounded drop-shadow px-3 py-2 outline-none focus:border-blue-500 font-bold"
          >
            {NOTES.map(note => (
              <option key={note} value={note}>{note}</option>
            ))}
          </select>
        </div>

        {/* Chord Type Selector */}
        <div className="flex flex-col">
          <label className="text-sm text-gray-400 mb-1 font-semibold">コードタイプ</label>
          <select 
            value={selectedChordType} 
            onChange={(e) => setSelectedChordType(e.target.value as ChordType)}
            className="bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 outline-none focus:border-blue-500 font-bold"
          >
            {(activeStringsCount === 3 || activeStringsCount < 3 || activeStringsCount > 4) && (
              <optgroup label="トライアド (3和音)">
                {CHORD_TYPES.slice(0, 6).map(type => (
                  <option key={type} value={type}>{getChordLabel(type)}</option>
                ))}
              </optgroup>
            )}
            {(activeStringsCount === 4 || activeStringsCount < 3 || activeStringsCount > 4) && (
              <optgroup label="テトラッド (4和音)">
                {CHORD_TYPES.slice(6).map(type => (
                  <option key={type} value={type}>{getChordLabel(type)}</option>
                ))}
              </optgroup>
            )}
          </select>
        </div>
      </div>

      {/* Display Mode Toggle */}
      <div className="flex flex-col">
        <label className="text-sm text-gray-400 mb-1 font-semibold">表示モード</label>
        <div className="flex bg-gray-700 rounded overflow-hidden border border-gray-600">
          <button 
            className={`px-4 py-2 text-sm font-bold transition-colors ${displayMode === 'note' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
            onClick={() => setDisplayMode("note")}
          >
            音名
          </button>
          <button 
            className={`px-4 py-2 text-sm font-bold transition-colors ${displayMode === 'degree' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}
            onClick={() => setDisplayMode("degree")}
          >
            度数
          </button>
        </div>
      </div>

    </div>
  );
};
