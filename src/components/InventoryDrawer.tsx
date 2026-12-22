import React, { useState } from 'react';
import { Combine, X } from 'lucide-react';
import { COMBINE_RECIPES, getItemById } from '../adventure/data';
import { InventoryItem } from '../adventure/types';
import { ItemIcon } from './ItemIcon';

interface InventoryDrawerProps {
  inventory: string[];
  collectedCoins: number;
  onCombine: (itemA: string, itemB: string) => { ok: boolean; message: string };
  onClose: () => void;
}

export const InventoryDrawer: React.FC<InventoryDrawerProps> = ({
  inventory,
  collectedCoins,
  onCombine,
  onClose,
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const items = inventory
    .map((id) => getItemById(id))
    .filter((i): i is InventoryItem => Boolean(i));

  const toggle = (id: string) => {
    setFeedback(null);
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCombine = () => {
    if (selected.length !== 2) return;
    const res = onCombine(selected[0], selected[1]);
    setFeedback({ ok: res.ok, text: res.message });
    setSelected([]);
  };

  const availableRecipe = COMBINE_RECIPES.find(
    (r) =>
      inventory.includes(r.itemA) &&
      inventory.includes(r.itemB) &&
      !inventory.includes(r.resultId)
  );

  const inspected = selected.length === 1 ? getItemById(selected[0]) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07110C]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#13291F] border border-[#C99B3E]/45 shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#0E1E16] border-b border-[#264738]">
          <div>
            <h3 className="text-xl font-semibold text-[#FFF1CF]">Explorer Satchel & Relics</h3>
            <p className="text-xs text-[#A3C2B0] font-mono-tabular">
              {items.length} items · {collectedCoins}/5 Sun Coins collected
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={selected.length !== 2}
              onClick={handleCombine}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E5B44B] hover:bg-[#F5CA6A] disabled:opacity-35 text-[#2C1C0A] text-xs font-bold"
            >
              <Combine className="w-3.5 h-3.5" />
              <span>Combine ({selected.length}/2)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#A3C2B0] hover:text-white"
              aria-label="Close inventory"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {availableRecipe && (
            <div className="p-3 rounded-lg bg-[#E5B44B]/15 border border-[#E5B44B]/45 text-xs text-[#FFE6A3]">
              Craftable hint: Select <strong>{getItemById(availableRecipe.itemA)?.name}</strong> and{' '}
              <strong>{getItemById(availableRecipe.itemB)?.name}</strong> to combine them!
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-lg text-xs border ${
                feedback.ok
                  ? 'bg-[#1D4D37] border-[#52D196] text-[#D8FCEA]'
                  : 'bg-[#3D2218] border-[#C96C4A] text-[#FFE0D4]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {items.length === 0 ? (
            <p className="text-center py-8 text-sm text-[#A3C2B0]">
              Your satchel is empty. Walk near glowing relics or click objects to collect them.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {items.map((item) => {
                const isSel = selected.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggle(item.id)}
                    className={`p-3.5 rounded-xl border text-left flex flex-col gap-2 transition-all ${
                      isSel
                        ? 'bg-[#214B38] border-[#F6CF6B] ring-1 ring-[#F6CF6B]/50'
                        : 'bg-[#10221A] border-[#274A3A] hover:border-[#689A7F]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <ItemIcon icon={item.icon} className="w-6 h-6" />
                      <span className="text-[10px] font-mono uppercase text-[#8EB09D]">
                        {item.rarity}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#F4E7CA] leading-snug">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {inspected && (
            <div className="p-4 rounded-xl parchment-card space-y-1.5">
              <p className="text-sm font-bold text-[#2F1D0E]">{inspected.name}</p>
              <p className="text-xs text-[#4A321B]">{inspected.description}</p>
              <p className="text-xs italic text-[#694825] pt-1">{inspected.journalNote}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
