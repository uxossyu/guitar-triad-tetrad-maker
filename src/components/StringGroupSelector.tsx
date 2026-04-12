import React from "react";
import type { ValidString } from "../lib/fretboard";

interface StringGroupSelectorProps {
  activeStrings: ValidString[];
  setActiveStrings: (strings: ValidString[]) => void;
}

interface GroupOption {
  group: string;
  label: string;
}

export const StringGroupSelector: React.FC<StringGroupSelectorProps> = ({
  activeStrings,
  setActiveStrings,
}) => {
  const isTriad = activeStrings.length === 3;
  const isTetrad = activeStrings.length === 4;

  const handleGroupSelect = (groupStr: string) => {
    const strings = groupStr.split('-').map(Number) as ValidString[];
    setActiveStrings(strings);
  };

  const getActiveGroupString = () => [...activeStrings].sort().join('-');

  const renderGroupButtons = (options: GroupOption[], title: string) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-400 font-semibold">{title}</span>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => {
          const isActive = getActiveGroupString() === opt.group;
          return (
            <button
              key={opt.group}
              onClick={() => handleGroupSelect(opt.group)}
              className={`px-3 py-1.5 text-xs font-bold rounded border transition-colors ${isActive ? 'bg-blue-600 border-blue-500 text-white shadow-md' : 'bg-gray-800 border-gray-600 text-gray-400 hover:bg-gray-700 hover:text-white'}`}
              title={`弦: ${opt.group}`}
            >
              {opt.label} <span className={`text-[10px] ml-1 ${isActive ? 'text-blue-200' : 'text-gray-500'}`}>({opt.group})</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 mt-4 bg-gray-800/30 p-4 py-6 rounded-lg border border-gray-700/50">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* トライアド */}
        <div className="flex flex-col gap-4 md:border-r md:border-gray-700/50 md:pr-8">
          <div className="text-gray-300 font-bold border-b border-gray-700 pb-1 mb-2">トライアド (3和音)</div>
          {renderGroupButtons([
            { group: "1-2-3", label: "クローズド" },
            { group: "2-3-4", label: "クローズド" },
            { group: "3-4-5", label: "クローズド" },
            { group: "4-5-6", label: "クローズド" },
          ], "クローズド")}
          {renderGroupButtons([
            { group: "1-2-4", label: "オープン" },
            { group: "2-3-5", label: "オープン" },
            { group: "3-4-6", label: "オープン" },
          ], "オープン(スプレッド)")}
        </div>

        {/* テトラッド */}
        <div className="flex flex-col gap-4">
          <div className="text-gray-300 font-bold border-b border-gray-700 pb-1 mb-2">テトラッド (4和音)</div>
          {renderGroupButtons([
            { group: "1-2-3-4", label: "Drop 2" },
            { group: "2-3-4-5", label: "Drop 2" },
            { group: "3-4-5-6", label: "Drop 2" },
          ], "Drop 2")}
          {renderGroupButtons([
            { group: "1-2-3-5", label: "Drop 3" },
            { group: "2-3-4-6", label: "Drop 3" },
          ], "Drop 3")}
          {renderGroupButtons([
            { group: "1-2-4-5", label: "Drop 2&4" },
            { group: "2-3-5-6", label: "Drop 2&4" },
          ], "Drop 2 & 4")}
        </div>
      </div>
    </div>
  );
};
