import React from "react";
import type { ValidString } from "../lib/fretboard";

export type FretMarkerColor = "root" | "third" | "fifth" | "seventh" | "scale" | "muted";

export interface FretMarker {
  stringNum: ValidString;
  fret: number;
  label: string;
  colorType: FretMarkerColor;
  isHighlighted: boolean;
  isTargetRoot?: boolean;
  isOpenString?: boolean; // New property for visual distinction
  onClick?: () => void;
}

interface GuitarFretboardProps {
  markers: FretMarker[];
  fretCount?: number;
  activeStrings?: ValidString[]; // Array of strings to brightly highlight
}

const COLOR_MAP: Record<FretMarkerColor, string> = {
  root: "#F59E0B",   // Gold/Orange
  third: "#EF4444",  // Red
  fifth: "#3B82F6",  // Blue
  seventh: "#8B5CF6",// Purple
  scale: "#9CA3AF",  // Gray
  muted: "rgba(156, 163, 175, 0.3)", // Very faint gray
};

const getHighlightColor = (colorType: FretMarkerColor, isHighlighted: boolean) => {
  if (!isHighlighted) return COLOR_MAP.muted;
  return COLOR_MAP[colorType];
};

export const GuitarFretboard: React.FC<GuitarFretboardProps> = ({ 
  markers, 
  fretCount = 15,
  activeStrings = [1, 2, 3, 4, 5, 6] 
}) => {
  const strings: ValidString[] = [1, 2, 3, 4, 5, 6]; // High to low physically in UI is 1 at top, 6 at bottom
  // Let's render 1 (High E) at the top, 6 (Low E) at the bottom.
  
  // Sizing constants
  const stringSpacing = 30;
  const fretWidth = 60;
  const topPadding = 20;
  const leftPadding = 40;
  
  const width = leftPadding + (fretCount * fretWidth) + 20;
  const height = topPadding * 2 + (5 * stringSpacing);

  const renderFretLines = () => {
    const lines = [];
    for (let i = 0; i <= fretCount; i++) {
      const x = leftPadding + (i * fretWidth);
      lines.push(
        <line
          key={`fret-${i}`}
          x1={x}
          y1={topPadding}
          x2={x}
          y2={height - topPadding}
          stroke={i === 0 ? "#D1D5DB" : "#4B5563"}
          strokeWidth={i === 0 ? 6 : 2}
        />
      );
      // Fret numbers
      if (i > 0) {
        lines.push(
          <text
            key={`fret-text-${i}`}
            x={x - (fretWidth / 2)}
            y={height + 15}
            fill="#9CA3AF"
            fontSize="12"
            textAnchor="middle"
          >
            {i}
          </text>
        );
      }
    }
    return lines;
  };

  const renderPositionMarkers = () => {
    const singleDots = [3, 5, 7, 9, 15, 17, 19, 21];
    const doubleDots = [12, 24];
    const dots = [];

    for (let i = 1; i <= fretCount; i++) {
      const cx = leftPadding + (i * fretWidth) - (fretWidth / 2);
      const cyCenter = height / 2;
      
      if (singleDots.includes(i)) {
        dots.push(<circle key={`dot-${i}`} cx={cx} cy={cyCenter} r={6} fill="#374151" />);
      } else if (doubleDots.includes(i)) {
        dots.push(<circle key={`dot-${i}-1`} cx={cx} cy={cyCenter - stringSpacing} r={6} fill="#374151" />);
        dots.push(<circle key={`dot-${i}-2`} cx={cx} cy={cyCenter + stringSpacing} r={6} fill="#374151" />);
      }
    }
    return dots;
  };

  const renderStrings = () => {
    return strings.map((stringNum, idx) => {
      const y = topPadding + (idx * stringSpacing);
      const isActive = activeStrings.includes(stringNum);
      return (
        <g key={`string-group-${stringNum}`}>
           <text
            x={15}
            y={y + 4}
            fill={isActive ? "#E5E7EB" : "#6B7280"}
            fontSize="12"
            fontWeight="bold"
            textAnchor="middle"
          >
            {stringNum}
          </text>
          <line
            x1={leftPadding}
            y1={y}
            x2={width - 20}
            y2={y}
            stroke={isActive ? "#9CA3AF" : "#4B5563"}
            strokeWidth={1 + (idx * 0.3)} // Lower strings are thicker
          />
        </g>
      );
    });
  };

  const renderMarkers = () => {
    return markers.map((marker, idx) => {
      const stringIdx = marker.stringNum - 1; // 1 -> 0, 6 -> 5
      const isActiveString = activeStrings.includes(marker.stringNum);
      const effectivelyHighlighted = marker.isHighlighted && isActiveString;
      
      const cx = marker.fret === 0 
        ? leftPadding - 15 
        : leftPadding + (marker.fret * fretWidth) - (fretWidth / 2);
      
      const cy = topPadding + (stringIdx * stringSpacing);

      return (
        <g 
          key={`marker-${idx}`} 
          className={`${marker.onClick ? "cursor-pointer transition-transform hover:scale-110" : ""} ${marker.isTargetRoot ? "animate-pulse" : ""}`}
          onClick={marker.onClick}
        >
          {marker.fret === 0 ? (
            // Open string: Ring icon
            <>
              <circle 
                cx={cx} 
                cy={cy} 
                r={12} 
                fill="transparent"
                stroke={getHighlightColor(marker.colorType, effectivelyHighlighted)}
                strokeWidth={3}
              />
              <circle 
                cx={cx} 
                cy={cy} 
                r={6} 
                fill={getHighlightColor(marker.colorType, effectivelyHighlighted)}
                className="opacity-50"
              />
            </>
          ) : (
            // Regular pressed note
            <circle 
              cx={cx} 
              cy={cy} 
              r={marker.isTargetRoot ? 14 : 12} 
              fill={getHighlightColor(marker.colorType, effectivelyHighlighted)}
              stroke={marker.isTargetRoot ? "#FFFFFF" : "#1F2937"}
              strokeWidth={marker.isTargetRoot ? 3 : 2}
              className="transition-all duration-300"
            />
          )}
          <text
            x={cx}
            y={cy + 4}
            fill={marker.fret === 0 ? "#E5E7EB" : "#FFFFFF"}
            fontSize={marker.isTargetRoot ? "11" : "10"}
            fontWeight="bold"
            textAnchor="middle"
          >
            {marker.label}
          </text>
        </g>
      );
    });
  };

  return (
    <div className="w-full flex justify-center overflow-x-auto p-4 select-none">
      <svg 
        width={width} 
        height={height + 25} 
        viewBox={`0 0 ${width} ${height + 25}`} 
        className="bg-gray-900 rounded-lg shadow-xl"
      >
        {renderPositionMarkers()}
        {renderFretLines()}
        {renderStrings()}
        {renderMarkers()}
      </svg>
    </div>
  );
};
