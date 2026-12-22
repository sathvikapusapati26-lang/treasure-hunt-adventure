import React, { useState } from 'react';
import { Check, HelpCircle, Lock, Sparkles, X } from 'lucide-react';
import { PuzzleType } from '../adventure/types';

interface PuzzleModalProps {
  puzzleId: PuzzleType;
  inventory: string[];
  onSolved: (puzzleId: PuzzleType) => void;
  onUseHint: () => void;
  onClose: () => void;
}

const SYMBOLS = [
  { id: 'leaf', label: 'Leaf', glyph: '🌿' },
  { id: 'sun', label: 'Sun', glyph: '☀' },
  { id: 'wave', label: 'Wave', glyph: '≈' },
  { id: 'moon', label: 'Moon', glyph: '☾' },
];

const CIPHER_TEXT = 'QDW JROG EXW WLPH'; // Caesar +3 shift of "NOT GOLD BUT TIME"

function shiftCaesar(str: string, shift: number): string {
  return str
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + shift + 26) % 26) + 65);
      }
      return ch;
    })
    .join('');
}

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  puzzleId,
  inventory,
  onSolved,
  onUseHint,
  onClose,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Puzzle 1: Drag-and-drop map assembly
  const [placedWest, setPlacedWest] = useState(false);
  const [placedEast, setPlacedEast] = useState(false);

  // Puzzle 2: Riddle
  const [riddleAnswer, setRiddleAnswer] = useState('');

  // Puzzle 3: Forest symbol order
  const [symbolSeq, setSymbolSeq] = useState<string[]>([]);

  // Puzzle 4: Cave numbers (3 - 7 - 5)
  const [caveDials, setCaveDials] = useState<[number, number, number]>([0, 0, 0]);

  // Puzzle 5: Temple cipher shift (-3 reveals NOT GOLD BUT TIME)
  const [shift, setShift] = useState(0);

  // Puzzle 6: Vault chest (4 - 2 - 8)
  const [chestDials, setChestDials] = useState<[number, number, number]>([0, 0, 0]);

  const revealHint = () => {
    if (!showHint) {
      setShowHint(true);
      onUseHint();
    }
  };

  const renderPuzzleContent = () => {
    switch (puzzleId) {
      case 'map_drag': {
        const hasA = inventory.includes('torn_map_a');
        const hasB = inventory.includes('torn_map_b');

        const handleDrop = (slot: 'west' | 'east', piece: string) => {
          setError(null);
          if (slot === 'west' && piece === 'west') {
            setPlacedWest(true);
            if (placedEast) onSolved('map_drag');
          } else if (slot === 'east' && piece === 'east') {
            setPlacedEast(true);
            if (placedWest) onSolved('map_drag');
          } else {
            setError('That torn edge does not fit this side of the coastline.');
          }
        };

        return (
          <div className="space-y-4">
            <p className="text-sm text-[#4A321B]">
              Drag (or tap) the torn parchment pieces onto their matching halves of the ancient map.
            </p>
            {(!hasA || !hasB) && (
              <div className="p-3 rounded-lg bg-[#693D1B]/15 border border-[#8E592C]/40 text-xs font-medium text-[#5A2F10]">
                Missing torn map pieces! Pick up the Brass Spyglass and Torn Diary on the balcony desk first.
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#D8BF8E] border-2 border-dashed border-[#7F5A2E]">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop('west', e.dataTransfer.getData('text/plain'))}
                className={`h-28 rounded-lg flex flex-col items-center justify-center border-2 transition-all ${
                  placedWest
                    ? 'bg-[#26563D] border-[#E5B44B] text-[#FFF1C7]'
                    : 'bg-[#EAD6AC]/80 border-[#8C683B] text-[#6B4A23]'
                }`}
              >
                <span className="text-xs font-mono uppercase">West Coast</span>
                <span className="text-sm font-bold mt-1">
                  {placedWest ? 'Forest Piece Placed' : 'Drop West Piece'}
                </span>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop('east', e.dataTransfer.getData('text/plain'))}
                className={`h-28 rounded-lg flex flex-col items-center justify-center border-2 transition-all ${
                  placedEast
                    ? 'bg-[#7A4420] border-[#E5B44B] text-[#FFF1C7]'
                    : 'bg-[#EAD6AC]/80 border-[#8C683B] text-[#6B4A23]'
                }`}
              >
                <span className="text-xs font-mono uppercase">East Coast</span>
                <span className="text-sm font-bold mt-1">
                  {placedEast ? 'Temple Piece Placed' : 'Drop East Piece'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {hasA && !placedWest && (
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', 'west')}
                  onClick={() => handleDrop('west', 'west')}
                  className="px-4 py-2.5 rounded-lg bg-[#234C38] hover:bg-[#2C5E46] text-[#F6E8C8] text-xs font-bold shadow cursor-grab active:cursor-grabbing"
                >
                  West Piece (Forest & Cave)
                </button>
              )}
              {hasB && !placedEast && (
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', 'east')}
                  onClick={() => handleDrop('east', 'east')}
                  className="px-4 py-2.5 rounded-lg bg-[#6E3D1C] hover:bg-[#824B24] text-[#F6E8C8] text-xs font-bold shadow cursor-grab active:cursor-grabbing"
                >
                  East Piece (Sun Temple)
                </button>
              )}
            </div>
            {showHint && (
              <p className="text-xs bg-[#28503D]/15 p-3 rounded-lg text-[#1C3B2C]">
                Hint: Drag or simply tap each piece to snap it into its matching coast slot.
              </p>
            )}
          </div>
        );
      }

      case 'riddle': {
        const submit = (e: React.FormEvent) => {
          e.preventDefault();
          if (riddleAnswer.trim().toLowerCase().includes('compass')) {
            onSolved('riddle');
          } else {
            setError('Not quite… think of the brass instrument on the balcony desk.');
          }
        };
        return (
          <form onSubmit={submit} className="space-y-4">
            <blockquote className="p-4 rounded-xl bg-[#EAD6AC] border border-[#9B7240]/50 italic text-base text-[#362313] leading-relaxed">
              “I have a face with no eyes, a needle that never sews, and I point you straight toward the Forgotten Forest when the ocean wind blows. What am I?”
            </blockquote>
            <input
              type="text"
              value={riddleAnswer}
              onChange={(e) => {
                setError(null);
                setRiddleAnswer(e.target.value);
              }}
              placeholder="Type your answer…"
              className="w-full px-4 py-2.5 rounded-lg bg-white/85 border border-[#9A713F] text-[#2D1C0E] text-sm focus:outline-none focus:ring-2 focus:ring-[#D99D38]"
            />
            {showHint && (
              <p className="text-xs bg-[#28503D]/15 p-3 rounded-lg text-[#1C3B2C]">
                Hint: It’s the golden item you picked up from the corner of the desk! (Starts with C)
              </p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1D4231] hover:bg-[#26543F] text-[#FFF1C7] font-bold text-sm"
            >
              Unlock Next Location
            </button>
          </form>
        );
      }

      case 'forest_symbols': {
        const hasGateKey = inventory.includes('forest_gate_key');
        const target = ['leaf', 'sun', 'wave', 'moon'];

        const press = (id: string) => {
          setError(null);
          if (!hasGateKey) {
            setError('First combine the Ancient Bronze Key + Mossy Emerald Emblem inside your Inventory!');
            return;
          }
          const next = [...symbolSeq, id];
          if (next.length <= target.length) {
            setSymbolSeq(next);
            if (next.length === target.length) {
              if (next.every((s, i) => s === target[i])) {
                onSolved('forest_symbols');
              } else {
                setError('The mossy stones rumble and reset. Check the Old Explorer Diary order!');
                setSymbolSeq([]);
              }
            }
          }
        };

        return (
          <div className="space-y-4">
            <p className="text-sm text-[#4A321B]">
              Insert the Forest Gate Key and press the four nature symbols in the order etched inside Mateo’s diary.
            </p>
            {!hasGateKey && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-[#693D1B]/15 border border-[#8E592C]/40 text-xs font-medium text-[#5A2F10]">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Combine Ancient Bronze Key + Mossy Emerald Emblem in Inventory first.</span>
              </div>
            )}
            <div className="flex items-center justify-center gap-2 h-12 rounded-lg bg-[#233E31] px-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="w-10 h-8 rounded bg-[#14281E] border border-[#E5B44B]/40 flex items-center justify-center text-sm text-[#F6CF6B]"
                >
                  {symbolSeq[idx] ? SYMBOLS.find((s) => s.id === symbolSeq[idx])?.glyph : '·'}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {SYMBOLS.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => press(sym.id)}
                  className="flex flex-col items-center gap-1 py-3 rounded-xl bg-[#EAD6AC] hover:bg-[#DFC690] border border-[#9B7240]/60 text-[#2E1E0F] font-bold text-xs transition-all active:scale-95"
                >
                  <span className="text-lg">{sym.glyph}</span>
                  <span>{sym.label}</span>
                </button>
              ))}
            </div>
            {showHint && (
              <p className="text-xs bg-[#28503D]/15 p-3 rounded-lg text-[#1C3B2C]">
                Hint: Leaf → Sun → Wave → Moon.
              </p>
            )}
          </div>
        );
      }

      case 'cave_numbers': {
        const check = () => {
          if (caveDials[0] === 3 && caveDials[1] === 7 && caveDials[2] === 5) {
            onSolved('cave_numbers');
          } else {
            setError('The glowing runes dim. Check the crystal count clue carefully.');
          }
        };
        return (
          <div className="space-y-4">
            <p className="text-sm text-[#4A321B]">
              Ancient engraving: <em>“Count the fires in amber glass, the drops of ocean blue, and the five rings reflected in the stone pool.”</em>
            </p>
            <div className="grid grid-cols-3 gap-3">
              {['Amber', 'Blue', 'Rings'].map((lbl, idx) => (
                <div key={lbl} className="p-3 rounded-xl bg-[#152D38] text-[#E6F6FA] text-center space-y-2">
                  <span className="text-[11px] font-mono uppercase text-[#6ECBE0]">{lbl}</span>
                  <div className="text-3xl font-mono-tabular font-bold text-[#F6CF6B]">
                    {caveDials[idx]}
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCaveDials((d) => {
                          const n: [number, number, number] = [...d] as [number, number, number];
                          n[idx] = (n[idx] + 9) % 10;
                          return n;
                        })
                      }
                      className="w-8 h-8 rounded bg-[#1F4454] hover:bg-[#2B5D72] font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCaveDials((d) => {
                          const n: [number, number, number] = [...d] as [number, number, number];
                          n[idx] = (n[idx] + 1) % 10;
                          return n;
                        })
                      }
                      className="w-8 h-8 rounded bg-[#1F4454] hover:bg-[#2B5D72] font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {showHint && (
              <p className="text-xs bg-[#28503D]/15 p-3 rounded-lg text-[#1C3B2C]">
                Hint: Dial the numbers 3 – 7 – 5.
              </p>
            )}
            <button
              type="button"
              onClick={check}
              className="w-full py-2.5 rounded-lg bg-[#1B576E] hover:bg-[#236B87] text-white font-bold text-sm"
            >
              Open Hidden Passage
            </button>
          </div>
        );
      }

      case 'temple_cipher': {
        const decoded = shiftCaesar(CIPHER_TEXT, shift);
        const solved = decoded === 'NOT GOLD BUT TIME';
        return (
          <div className="space-y-4">
            <p className="text-sm text-[#4A321B]">
              Rotate the bronze sundial ring until the carved inscription translates into plain words.
            </p>
            <div className="p-5 rounded-xl bg-[#2E1E11] border-2 border-[#C8963E] text-center space-y-2">
              <p className="text-[11px] font-mono text-[#D9B675] uppercase">
                Cipher Shift: {shift >= 0 ? `+${shift}` : shift}
              </p>
              <p
                className={`text-xl sm:text-2xl font-mono tracking-[0.18em] font-bold ${
                  solved ? 'text-[#7DF2B8]' : 'text-[#FFE29E]'
                }`}
              >
                {decoded}
              </p>
            </div>
            <input
              type="range"
              min={-6}
              max={6}
              step={1}
              value={shift}
              onChange={(e) => {
                setError(null);
                setShift(Number(e.target.value));
              }}
              className="w-full accent-[#C8742D]"
            />
            {showHint && (
              <p className="text-xs bg-[#28503D]/15 p-3 rounded-lg text-[#1C3B2C]">
                Hint: Slide the sundial ring to −3.
              </p>
            )}
            <button
              type="button"
              disabled={!solved}
              onClick={() => onSolved('temple_cipher')}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#9F5520] hover:bg-[#B86326] disabled:opacity-40 text-white font-bold text-sm"
            >
              <Check className="w-4 h-4" />
              <span>{solved ? 'Unlock Final Treasure Vault' : 'Align the Sundial Message'}</span>
            </button>
          </div>
        );
      }

      case 'vault_chest': {
        const hasRelic = inventory.includes('starlight_relic');
        const check = () => {
          if (chestDials[0] === 4 && chestDials[1] === 2 && chestDials[2] === 8) {
            onSolved('vault_chest');
          } else {
            setError('The brass latch holds firm. Check the mural oath or forge your Starlight Relic!');
          }
        };
        return (
          <div className="space-y-4">
            <p className="text-sm text-[#4A321B]">
              Align the three gilded wheels on the legendary chest: <strong>Suns · Tides · Stars</strong>.
            </p>
            {hasRelic && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#234C38]/15 border border-[#234C38]/30 text-xs font-semibold text-[#183828]">
                <Sparkles className="w-4 h-4 text-[#B8821D]" />
                <span>Your Starlight Relic glows gently: 4 — 2 — 8</span>
              </div>
            )}
            <div className="grid grid-cols-3 gap-3">
              {['Suns', 'Tides', 'Stars'].map((lbl, idx) => (
                <div key={lbl} className="p-3 rounded-xl bg-[#3D2612] border border-[#D4A245]/60 text-center space-y-2">
                  <span className="text-[11px] font-mono uppercase text-[#F4D078]">{lbl}</span>
                  <div className="text-3xl font-mono-tabular font-bold text-[#FFF3CE]">
                    {chestDials[idx]}
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setChestDials((d) => {
                          const n: [number, number, number] = [...d] as [number, number, number];
                          n[idx] = (n[idx] + 9) % 10;
                          return n;
                        })
                      }
                      className="w-8 h-8 rounded bg-[#5A391C] hover:bg-[#734A24] text-[#FFE8AA] font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setChestDials((d) => {
                          const n: [number, number, number] = [...d] as [number, number, number];
                          n[idx] = (n[idx] + 1) % 10;
                          return n;
                        })
                      }
                      className="w-8 h-8 rounded bg-[#5A391C] hover:bg-[#734A24] text-[#FFE8AA] font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {showHint && (
              <p className="text-xs bg-[#28503D]/15 p-3 rounded-lg text-[#1C3B2C]">
                Hint: 4 Suns · 2 Tides · 8 Stars (4 – 2 – 8).
              </p>
            )}
            <button
              type="submit"
              onClick={check}
              className="w-full py-3 rounded-lg bg-gradient-to-b from-[#F4CA64] to-[#D69B34] hover:brightness-105 text-[#2E1E0A] font-bold text-sm shadow-lg"
            >
              Open the Legendary Chest
            </button>
          </div>
        );
      }
    }
  };

  const titles: Record<PuzzleType, string> = {
    map_drag: 'Assemble the Torn Map',
    riddle: 'The Cartographer’s Riddle',
    forest_symbols: 'Forest Gate Seal',
    cave_numbers: 'Crystal Bridge Combination',
    temple_cipher: 'Ancient Sundial Cipher',
    vault_chest: 'The Legendary Treasure Chest',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07110C]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl parchment-card overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#3D2817] text-[#FFF1CF]">
          <h3 className="text-lg font-semibold">{titles[puzzleId]}</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={revealHint}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#583920] hover:bg-[#6E4829] text-xs font-medium text-[#F6CF6B]"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Hint</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-[#DEC9A1] hover:text-white"
              aria-label="Close puzzle"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {renderPuzzleContent()}
          {error && (
            <p className="text-xs font-semibold text-[#8C2B1B] bg-[#C4442C]/10 border border-[#C4442C]/30 p-3 rounded-lg">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
