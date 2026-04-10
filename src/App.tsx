import React, { useState, useMemo, useEffect } from 'react';
import type { Note, ChordType, IntervalDegree } from './lib/musicTheory';
import { getChordTones, getIntervalBetween, CHORD_INTERVALS } from './lib/musicTheory';
import type { ValidString } from './lib/fretboard';
import { findNotePositionsOnString, FRET_COUNT } from './lib/fretboard';
import type { DisplayMode } from './lib/degreeLabels';
import { getLabel } from './lib/degreeLabels';
import { playNote, playChord } from './lib/audioEngine';
import { GuitarFretboard } from './components/GuitarFretboard';
import type { FretMarker, FretMarkerColor } from './components/GuitarFretboard';
import { findValidVoicings } from './lib/voicingLogic';
import type { Voicing } from './lib/voicingLogic';
import { ControlPanel } from './components/ControlPanel';
import { StringGroupSelector } from './components/StringGroupSelector';
import { ChordInfo } from './components/ChordInfo';
import { DegreeOverlay } from './components/DegreeOverlay';

function App() {
  const [selectedRoot, setSelectedRoot] = useState<Note>("C");
  const [selectedChordType, setSelectedChordType] = useState<ChordType>("Major");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("degree");
  const [activeStrings, setActiveStrings] = useState<ValidString[]>([1, 2, 3]);
  const [targetRootString, setTargetRootString] = useState<ValidString | null>(null);
  const [showDegreeOverlay, setShowDegreeOverlay] = useState<boolean>(false);
  
  // View Modes: 'pattern' (no open), 'pattern-open' (with open), 'all' (all tones)
  type ViewMode = 'pattern' | 'pattern-open' | 'all';
  const [viewMode, setViewMode] = useState<ViewMode>('pattern');
  const [selectedPatternIndex, setSelectedPatternIndex] = useState<number>(0);

  // Derived states for logic
  const patternMode = viewMode !== 'all';
  const allowOpenStrings = viewMode === 'pattern-open' || viewMode === 'all';

  // Sync ChordType with activeStrings length
  useEffect(() => {
    const isTriad = activeStrings.length === 3;
    const isTetrad = activeStrings.length === 4;
    
    if (selectedChordType === "Custom") return;
    const intervalsCount = CHORD_INTERVALS[selectedChordType]?.length || 0;

    if (isTriad && intervalsCount !== 3) {
      setSelectedChordType("Major");
    } else if (isTetrad && intervalsCount !== 4) {
      setSelectedChordType("Maj7");
    }
  }, [activeStrings.length]);

  // Calculate all valid playable voicings
  const validVoicings = useMemo(() => {
    if (viewMode === 'all') return [];
    const voicings = findValidVoicings(
      selectedRoot, 
      selectedChordType, 
      activeStrings, 
      targetRootString, 
      FRET_COUNT, 
      viewMode === 'pattern-open'
    );
    setSelectedPatternIndex(0); 
    return voicings;
  }, [selectedRoot, selectedChordType, activeStrings, targetRootString, viewMode]);

  const currentVoicing = validVoicings[selectedPatternIndex] || null;

  // Generate all fret markers for the current state
  const markers = useMemo(() => {
    const chordTones = getChordTones(selectedRoot, selectedChordType);
    if (chordTones.length === 0) return [];

    const newMarkers: FretMarker[] = [];

    const getColorForInterval = (interval: IntervalDegree): FretMarkerColor => {
      if (interval === "1") return "root";
      if (["3", "b3"].includes(interval)) return "third";
      if (["5", "b5", "#5"].includes(interval)) return "fifth";
      if (["7", "b7", "6"].includes(interval)) return "seventh";
      return "scale";
    };

    if (patternMode && currentVoicing) {
      // Only show the notes in the current pattern
      currentVoicing.forEach(v => {
        newMarkers.push({
          stringNum: v.stringNum,
          fret: v.fret,
          label: getLabel(displayMode, v.note, v.interval),
          colorType: getColorForInterval(v.interval),
          isHighlighted: true,
          isTargetRoot: v.interval === "1" && v.stringNum === targetRootString,
          onClick: () => playNote(v.note, v.stringNum, v.fret)
        });
      });
    } else {
      // Show ALL tones (legacy mode)
      activeStrings.forEach(stringNum => {
        chordTones.forEach(tone => {
          const positions = findNotePositionsOnString(tone, stringNum, FRET_COUNT);
          const interval = getIntervalBetween(selectedRoot, tone);
          
          positions.forEach(fret => {
            let isHighlighted = true;
            let isTargetRoot = false;

            if (targetRootString !== null && interval === "1") {
              if (stringNum === targetRootString) {
                isTargetRoot = true;
              } else {
                isHighlighted = false;
              }
            }

            newMarkers.push({
              stringNum,
              fret,
              label: getLabel(displayMode, tone, interval),
              colorType: getColorForInterval(interval),
              isHighlighted,
              isTargetRoot,
              onClick: () => playNote(tone, stringNum, fret)
            });
          });
        });
      });
    }

    return newMarkers;
  }, [selectedRoot, selectedChordType, activeStrings, targetRootString, displayMode, patternMode, currentVoicing]);

  return (
    <div className="min-h-screen py-8 px-4 flex flex-col gap-6">
      <div className="text-center mb-4">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 tracking-tight">
          ギタートライアド＆テトラッド・メーカー
        </h1>
        <p className="text-gray-400 mt-2">コード構成音とボイシングを視覚的に学ぶための指板ツール</p>
      </div>

      <ControlPanel 
        selectedRoot={selectedRoot}
        setSelectedRoot={setSelectedRoot}
        selectedChordType={selectedChordType}
        setSelectedChordType={setSelectedChordType}
        displayMode={displayMode}
        setDisplayMode={setDisplayMode}
        activeStringsCount={activeStrings.length}
      />

      <StringGroupSelector 
        activeStrings={activeStrings}
        setActiveStrings={setActiveStrings}
        targetRootString={targetRootString}
        setTargetRootString={setTargetRootString}
      />

      {/* Voicing Pattern Navigator */}
      <div className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-between bg-gray-800/80 p-4 rounded-xl border border-gray-700 backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 font-semibold mb-1">表示設定</span>
            <div className="flex bg-gray-700 rounded border border-gray-600 overflow-hidden">
              <button 
                onClick={() => setViewMode('pattern')}
                className={`px-4 py-1.5 text-sm font-bold transition-colors ${viewMode === 'pattern' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}
              >
                通常
              </button>
              <button 
                onClick={() => setViewMode('pattern-open')}
                className={`px-4 py-1.5 text-sm font-bold transition-colors ${viewMode === 'pattern-open' ? 'bg-amber-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}
              >
                開放弦あり
              </button>
              <button 
                onClick={() => setViewMode('all')}
                className={`px-4 py-1.5 text-sm font-bold transition-colors ${viewMode === 'all' ? 'bg-gray-600 text-white' : 'text-gray-400 hover:bg-gray-600'}`}
              >
                全音表示
              </button>
            </div>
          </div>

          {patternMode && validVoicings.length > 0 && (
            <div className="flex flex-col">
              <span className="text-xs text-gray-400 font-semibold mb-1">パターン切替</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setSelectedPatternIndex(prev => (prev - 1 + validVoicings.length) % validVoicings.length)}
                  className="bg-gray-700 hover:bg-gray-600 text-white w-8 h-8 rounded-full flex items-center justify-center border border-gray-600 shadow-sm"
                >
                  ←
                </button>
                <span className="text-sm font-mono text-white w-12 text-center">
                  {selectedPatternIndex + 1} / {validVoicings.length}
                </span>
                <button 
                  onClick={() => setSelectedPatternIndex(prev => (prev + 1) % validVoicings.length)}
                  className="bg-gray-700 hover:bg-gray-600 text-white w-8 h-8 rounded-full flex items-center justify-center border border-gray-600 shadow-sm"
                >
                  →
                </button>
              </div>
            </div>
          )}
        </div>

        {patternMode && currentVoicing && (
          <button 
            onClick={() => playChord(currentVoicing.map(v => ({ note: v.note, stringNum: v.stringNum, fret: v.fret })))}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg transform active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="text-lg">♪</span> コードを鳴らす
          </button>
        )}
      </div>

      <GuitarFretboard 
        markers={markers} 
        activeStrings={activeStrings} 
      />

      <ChordInfo 
        root={selectedRoot}
        chordType={selectedChordType}
        markers={markers}
      />

      <DegreeOverlay 
        showDegreeOverlay={showDegreeOverlay}
        setShowDegreeOverlay={setShowDegreeOverlay}
      />
    </div>
  );
}

export default App;
