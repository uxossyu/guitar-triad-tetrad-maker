import React from "react";

interface DegreeOverlayProps {
  showDegreeOverlay: boolean;
  setShowDegreeOverlay: (show: boolean) => void;
}

export const DegreeOverlay: React.FC<DegreeOverlayProps> = ({
  showDegreeOverlay,
  setShowDegreeOverlay,
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setShowDegreeOverlay(!showDegreeOverlay)}
        className={`rounded-full shadow-lg p-3 font-bold text-sm transition-all ${
          showDegreeOverlay 
            ? 'bg-purple-600 text-white hover:bg-purple-500' 
            : 'bg-gray-800 border border-gray-600 text-gray-300 hover:bg-gray-700'
        }`}
      >
        {showDegreeOverlay ? "凡例を閉じる" : "度数の色・凡例を表示"}
      </button>
      
      {showDegreeOverlay && (
        <div className="absolute bottom-16 right-0 w-64 bg-gray-800 border border-gray-700 
                        shadow-2xl rounded-lg p-4 text-sm text-gray-200 animate-fade-in-up">
          <h3 className="font-bold text-white mb-2 text-base border-b border-gray-700 pb-1">
            度数の色分けガイド
          </h3>
          <ul className="space-y-2 mt-2">
            <li className="flex justify-between items-center">
              <span>ルート (R)</span>
              <span className="w-4 h-4 rounded-full bg-[#F59E0B]"></span>
            </li>
            <li className="flex justify-between items-center">
              <span>3度 (3 / b3)</span>
              <span className="w-4 h-4 rounded-full bg-[#EF4444]"></span>
            </li>
            <li className="flex justify-between items-center">
              <span>5度 (5 / b5 / #5)</span>
              <span className="w-4 h-4 rounded-full bg-[#3B82F6]"></span>
            </li>
            <li className="flex justify-between items-center">
              <span>7度 (7 / b7)</span>
              <span className="w-4 h-4 rounded-full bg-[#8B5CF6]"></span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};
