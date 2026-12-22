import React from 'react';
import { Check, Lock, X } from 'lucide-react';
import { ADV_IMAGES, LEVELS } from '../adventure/data';
import { LevelId, PuzzleType } from '../adventure/types';

interface TreasureMapModalProps {
  currentLevel: LevelId;
  unlockedLevel: LevelId;
  solvedPuzzles: PuzzleType[];
  onSelectLevel: (level: LevelId) => void;
  onClose: () => void;
}

export const TreasureMapModal: React.FC<TreasureMapModalProps> = ({
  currentLevel,
  unlockedLevel,
  solvedPuzzles,
  onSelectLevel,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07110C]/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-[#2A1D12] border-2 border-[#B5893C] shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#1E140B] border-b border-[#694A23]">
          <div>
            <h3 className="text-xl font-semibold text-[#FFF1CF]">Expedition Treasure Map</h3>
            <p className="text-xs text-[#D1B889]">Select any unlocked island landmark to travel there immediately.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#D1B889] hover:text-white"
            aria-label="Close map"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <img
            src={ADV_IMAGES.menuMap}
            alt="Interactive island expedition map"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />

          {/* Dotted red route linking all 5 stages */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
            <polyline
              points={LEVELS.map((l) => `${l.mapX},${l.mapY}`).join(' ')}
              fill="none"
              stroke="#B53726"
              strokeWidth="0.7"
              strokeDasharray="1.8 1.5"
              opacity="0.9"
            />
          </svg>

          {LEVELS.map((lvl) => {
            const unlocked = lvl.id <= unlockedLevel;
            const completed = solvedPuzzles.includes(lvl.requiredPuzzle);
            const active = lvl.id === currentLevel;
            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl.id)}
                style={{ left: `${lvl.mapX}%`, top: `${lvl.mapY}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 focus-visible:outline-none disabled:cursor-not-allowed"
              >
                <span
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-xl transition-transform group-hover:scale-110 ${
                    completed
                      ? 'bg-[#21593F] border-[#F6CF6B] text-[#F6CF6B]'
                      : active
                      ? 'bg-[#E5B44B] border-[#331F0B] text-[#2A1909]'
                      : unlocked
                      ? 'bg-[#382312] border-[#E5B44B] text-[#FFF1CF]'
                      : 'bg-[#1D1C19]/85 border-[#635D53] text-[#9A948A]'
                  }`}
                >
                  {completed ? (
                    <Check className="w-5 h-5" />
                  ) : unlocked ? (
                    <span className="font-mono font-bold text-sm">{lvl.id}</span>
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#1A1109]/92 border border-[#B5893C]/60 text-[11px] font-bold text-[#FFF0CA] whitespace-nowrap shadow">
                  {lvl.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
