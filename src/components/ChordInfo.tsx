import React from "react";
import type { Note, ChordType } from "../lib/musicTheory";
import { getChordTones, CHORD_INTERVALS } from "../lib/musicTheory";
import { getLabel } from "../lib/degreeLabels";
import type { FretMarker } from "./GuitarFretboard";

interface ChordInfoProps {
  root: Note;
  chordType: ChordType;
  markers: FretMarker[];
}

export const ChordInfo: React.FC<ChordInfoProps> = ({ root, chordType, markers }) => {
  const isCustom = chordType === "Custom";
  const intervals = isCustom ? [] : CHORD_INTERVALS[chordType];
  const tones = getChordTones(root, chordType);

  // Derive voicing from markers looking at the ones highlighted
  // Sorting by string number (6 to 1) means lowest pitch string to highest
  const highlightedMarkers = markers.filter(m => m.isHighlighted).sort((a, b) => b.stringNum - a.stringNum);
  
  return (
    <div className="w-full max-w-4xl mx-auto mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Basic Chord Info */}
      <div className="bg-gray-800 border border-gray-700 p-4 rounded-lg shadow">
        <h2 className="text-xl font-bold text-white mb-2 pb-2 border-b border-gray-700">
          コード名: <span className="text-blue-400">{root}{chordType.replace("Major", "").replace("Minor", "m")}</span>
        </h2>
        <div className="flex flex-wrap gap-2 mt-3">
          {tones.map((note, idx) => (
            <div key={idx} className="flex flex-col items-center bg-gray-900 px-3 py-1 rounded border border-gray-600">
              <span className="text-sm font-bold text-gray-200">{note}</span>
              <span className="text-xs text-gray-500">{intervals[idx] || "?"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Voicing Info */}
      <div className="bg-gray-800 border border-gray-700 p-4 rounded-lg shadow">
        <h2 className="text-xl font-bold text-white mb-2 pb-2 border-b border-gray-700">
          ボイシング・パターン
        </h2>
        {highlightedMarkers.length > 0 ? (
          <div className="flex flex-wrap gap-2 mt-3 items-center">
            {highlightedMarkers.map((marker, idx) => (
              <React.Fragment key={`v_${idx}`}>
                <div className="flex flex-col items-center bg-gray-900 px-3 py-1 rounded border border-gray-600">
                  <span className="text-sm font-bold text-gray-200">{marker.label}</span>
                  <span className="text-xs text-gray-500">{marker.stringNum}弦</span>
                </div>
                {idx < highlightedMarkers.length - 1 && <span className="text-gray-500">-</span>}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 mt-2">選択された弦セットに一致するボイシングが見つかりませんでした。</p>
        )}
      </div>
    </div>
  );
};
