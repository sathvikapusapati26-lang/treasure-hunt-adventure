import React from 'react';
import { Music, Volume2, VolumeX, X } from 'lucide-react';
import { AdventureAudioSettings } from '../adventure/types';

interface TreasureSettingsModalProps {
  settings: AdventureAudioSettings;
  onUpdate: (next: AdventureAudioSettings) => void;
  onResetGame?: () => void;
  onClose: () => void;
}

export const TreasureSettingsModal: React.FC<TreasureSettingsModalProps> = ({
  settings,
  onUpdate,
  onResetGame,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07110C]/85 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    onClick={onClose}
  >
    <div
      className="w-full max-w-md rounded-2xl bg-[#13291F] border border-[#C99B3E]/45 shadow-2xl overflow-hidden animate-slide-up"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-6 py-4 bg-[#0E1E16] border-b border-[#264738]">
        <h3 className="text-lg font-semibold text-[#FFF1CF]">Adventure Settings</h3>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-[#A3C2B0] hover:text-white"
          aria-label="Close settings"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#F4E6C8]">Master Sound</span>
          <button
            type="button"
            onClick={() => onUpdate({ ...settings, muted: !settings.muted })}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border ${
              settings.muted
                ? 'bg-[#3D2218] border-[#C96C4A] text-[#FFD8C7]'
                : 'bg-[#1D4A36] border-[#4CA87B] text-[#E6F9EE]'
            }`}
          >
            {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{settings.muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>

        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs text-[#C5D8CB]">
            <span>Biome Ambience (Waves / Forest / Cave)</span>
            <span className="font-mono-tabular">{Math.round(settings.ambienceVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.ambienceVolume}
            onChange={(e) => onUpdate({ ...settings, ambienceVolume: Number(e.target.value) })}
            className="w-full accent-[#E5B44B]"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="inline-flex items-center gap-2 text-sm text-[#F4E6C8]">
            <Music className="w-4 h-4 text-[#E5B44B]" />
            <span>Adventure Harp Music</span>
          </span>
          <input
            type="checkbox"
            checked={settings.musicEnabled}
            onChange={(e) => onUpdate({ ...settings, musicEnabled: e.target.checked })}
            className="w-4 h-4 accent-[#E5B44B]"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-[#F4E6C8]">Footsteps & Pickup Sounds</span>
          <input
            type="checkbox"
            checked={settings.sfxEnabled}
            onChange={(e) => onUpdate({ ...settings, sfxEnabled: e.target.checked })}
            className="w-4 h-4 accent-[#E5B44B]"
          />
        </label>

        {onResetGame && (
          <div className="pt-4 border-t border-[#264738] flex items-center justify-between">
            <span className="text-xs text-[#A3C2B0]">Start expedition from scratch</span>
            <button
              type="button"
              onClick={onResetGame}
              className="px-3.5 py-1.5 rounded-lg bg-[#47251A] hover:bg-[#5E3122] border border-[#C96C4A]/70 text-[#FFE0D4] text-xs font-semibold"
            >
              Reset Progress
            </button>
          </div>
        )}
      </div>
    </div>
  </div>
);
