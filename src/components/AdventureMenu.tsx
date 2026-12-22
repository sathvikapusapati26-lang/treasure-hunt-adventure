import React from 'react';
import { Award, Compass, Map as MapIcon, Play, RotateCcw, Settings } from 'lucide-react';
import { ADV_IMAGES } from '../adventure/data';

interface AdventureMenuProps {
  hasSave: boolean;
  unlockedLevel: number;
  collectedCoins: number;
  onStart: () => void;
  onContinue: () => void;
  onOpenCollection: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
}

export const AdventureMenu: React.FC<AdventureMenuProps> = ({
  hasSave,
  unlockedLevel,
  collectedCoins,
  onStart,
  onContinue,
  onOpenCollection,
  onOpenMap,
  onOpenSettings,
}) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#122219] px-6 py-12">
      {/* Animated ancient treasure map backdrop */}
      <img
        src={ADV_IMAGES.menuMap}
        alt="Ancient illustrated treasure island map"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover animate-map-drift opacity-75"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0E1E16]/75 via-[#1A2418]/58 to-[#0E1E16]/90" />
      <div className="absolute inset-0 adventure-vignette" />

      {/* Warm floating dust / firefly motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[
          ['14%', '28%', '0s'],
          ['26%', '68%', '1.2s'],
          ['48%', '22%', '2.4s'],
          ['76%', '34%', '0.8s'],
          ['84%', '66%', '1.9s'],
          ['62%', '74%', '3.1s'],
        ].map(([left, top, delay], idx) => (
          <span
            key={idx}
            className="absolute w-2 h-2 rounded-full bg-[#F6CF6B] shadow-[0_0_12px_#F6CF6B] animate-firefly"
            style={{ left, top, animationDelay: delay }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-xl w-full text-center space-y-7">
        <div className="space-y-2.5">
          <p className="text-xs font-mono tracking-[0.34em] text-[#F6CF6B] uppercase drop-shadow">
            An Expedition Across Lost Lands
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-[0.06em] text-[#FFF3D6] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)]">
            THE LOST TREASURE
          </h1>
          <p className="text-base sm:text-lg text-[#F0DFBA] font-medium drop-shadow">
            A Treasure Hunt Adventure
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-3 max-w-xs mx-auto">
          {hasSave && (
            <button
              type="button"
              onClick={onContinue}
              className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-b from-[#F4CA64] to-[#D69B34] hover:brightness-105 text-[#2E1E0A] font-bold text-sm tracking-wide shadow-xl transition-all active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Continue Journey · Stage {unlockedLevel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onStart}
            className={`flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm tracking-wide shadow-lg transition-all active:scale-[0.98] ${
              hasSave
                ? 'bg-[#183327]/92 hover:bg-[#224737] border border-[#E5B44B]/45 text-[#F6E8C8]'
                : 'bg-gradient-to-b from-[#F4CA64] to-[#D69B34] hover:brightness-105 text-[#2E1E0A]'
            }`}
          >
            {hasSave ? <RotateCcw className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
            <span>Start Adventure</span>
          </button>

          <button
            type="button"
            onClick={onOpenCollection}
            className="flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-[#2B1D12]/88 hover:bg-[#3B2819] border border-[#8E693A]/60 text-[#F4E6C8] font-medium text-sm transition-all"
          >
            <Award className="w-4 h-4 text-[#F6CF6B]" />
            <span>Treasure Collection ({collectedCoins}/5 coins)</span>
          </button>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenMap}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#183327]/85 hover:bg-[#234A39] border border-[#47755E] text-[#E6F1E8] text-xs font-semibold transition-colors"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#56CBE3]" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#183327]/85 hover:bg-[#234A39] border border-[#47755E] text-[#E6F1E8] text-xs font-semibold transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-[#E5B44B]" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      <p className="relative z-10 mt-12 text-xs text-[#DFCFA8]/85 drop-shadow">
        Move with WASD or Arrow keys · Click glowing clues · Press E to inspect
      </p>
    </div>
  );
};
