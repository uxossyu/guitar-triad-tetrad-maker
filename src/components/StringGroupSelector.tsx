import React from "react";
import type { ValidString } from "../lib/fretboard";

type PredefinedGroup = "1-2-3" | "2-3-4" | "3-4-5" | "4-5-6" | "1-2-3-4" | "2-3-4-5" | "3-4-5-6" | "Custom";

interface StringGroupSelectorProps {
  activeStrings: ValidString[];
  setActiveStrings: (strings: ValidString[]) => void;
  targetRootString: ValidString | null;
  setTargetRootString: (stringNum: ValidString | null) => void;
}

export const StringGroupSelector: React.FC<StringGroupSelectorProps> = ({
  activeStrings,
  setActiveStrings,
  targetRootString,
  setTargetRootString,
}) => {
  const isTriad = activeStrings.length === 3;
  const isTetrad = activeStrings.length === 4;

  const handleGroupSelect = (groupStr: string) => {
    const strings = groupStr.split('-').map(Number) as ValidString[];
    setActiveStrings(strings);
    // Reset target root string if it's no longer in the active group
    if (targetRootString && !strings.includes(targetRootString)) {
      setTargetRootString(null);
    }
  };

  const getActiveGroupString = () => [...activeStrings].sort().join('-');

  const renderGroupButtons = (groups: string[], label: string) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-400 font-semibold">{label}</span>
      <div className="flex bg-gray-800 rounded border border-gray-700 overflow-hidden">
        {groups.map(group => {
          const isActive = getActiveGroupString() === group;
          return (
            <button
              key={group}
              onClick={() => handleGroupSelect(group)}
              className={`px-3 py-1 text-sm font-bold transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}
            >
              {group}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 mt-4">
      <div className="flex flex-wrap gap-6 items-end">
        {renderGroupButtons(["1-2-3", "2-3-4", "3-4-5", "4-5-6"], "トライアド弦セット")}
        {renderGroupButtons(["1-2-3-4", "2-3-4-5", "3-4-5-6"], "テトラッド弦セット")}
        
        {/* Custom / Root String selector */}
        <div className="flex flex-col gap-1 ml-auto">
          <span className="text-xs text-gray-400 font-semibold">ルート弦の指定（ボイシング固定用）</span>
          <div className="flex gap-2">
            <select
              value={targetRootString || ""}
              onChange={(e) => setTargetRootString(e.target.value ? Number(e.target.value) as ValidString : null)}
              className="bg-gray-800 text-white border border-gray-700 rounded px-3 py-1 outline-none focus:border-blue-500 font-bold text-sm"
            >
              <option value="">指定なし (全パターン表示)</option>
              {activeStrings.map(s => (
                <option key={s} value={s}>{s}弦をルートにする</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {/* Custom String Selection UI for split groupings */}
      <div className="flex gap-2 items-center bg-gray-800/50 p-2 border border-gray-700 rounded border-dashed justify-center">
        <span className="text-sm text-gray-400 mr-2">表示する弦のカスタム選択:</span>
        {[1, 2, 3, 4, 5, 6].map((s) => {
          const str = s as ValidString;
          const isActive = activeStrings.includes(str);
          return (
            <button
              key={str}
              onClick={() => {
                const newStrings = isActive 
                  ? activeStrings.filter(x => x !== str)
                  : [...activeStrings, str].sort();
                if (newStrings.length > 0) setActiveStrings(newStrings as ValidString[]);
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                isActive ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {str}
            </button>
          );
        })}
      </div>
    </div>
  );
};
