import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Check,
  Coins,
  Compass,
  HelpCircle,
  Home,
  KeyRound,
  Lock,
  Map as MapIcon,
  RotateCcw,
  ScrollText,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { advAudio } from './adventure/audio';
import {
  ADV_IMAGES,
  COMBINE_RECIPES,
  LEVELS,
  getItemById,
  getLevelById,
} from './adventure/data';
import {
  clearAdvSave,
  createFreshSave,
  loadAdvAudio,
  loadAdvSave,
  persistAdvAudio,
  persistAdvSave,
} from './adventure/storage';
import {
  AdventureAudioSettings,
  AdventureSave,
  LevelHotspot,
  LevelId,
  PuzzleType,
} from './adventure/types';
import { AdventureMenu } from './components/AdventureMenu';
import { InventoryDrawer } from './components/InventoryDrawer';
import { PuzzleModal } from './components/PuzzleModal';
import { TreasureMapModal } from './components/TreasureMapModal';
import { TreasureSettingsModal } from './components/TreasureSettingsModal';

type Mode = 'menu' | 'playing' | 'ending';

export default function App() {
  const [mode, setMode] = useState<Mode>('menu');
  const [save, setSave] = useState<AdventureSave>(() => loadAdvSave() ?? createFreshSave());
  const [hasSave, setHasSave] = useState<boolean>(() => Boolean(loadAdvSave()?.started));
  const [audio, setAudio] = useState<AdventureAudioSettings>(() => loadAdvAudio());

  const [showInventory, setShowInventory] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleType | null>(null);
  const [noteModal, setNoteModal] = useState<{ title: string; text: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hintBanner, setHintBanner] = useState<string | null>(null);

  const keysHeld = useRef<Set<string>>(new Set());
  const lastStepAudio = useRef<number>(0);

  const level = getLevelById(save.currentLevel);

  const pushToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const updateSave = useCallback((updater: (prev: AdventureSave) => AdventureSave) => {
    setSave((prev) => {
      const next = updater(prev);
      persistAdvSave(next);
      setHasSave(true);
      return next;
    });
  }, []);

  // Sync audio & biome
  useEffect(() => {
    advAudio.applySettings(audio);
    persistAdvAudio(audio);
  }, [audio]);

  useEffect(() => {
    advAudio.setBiome(level.biome);
    setHintBanner(null);
  }, [level.biome, level.id]);

  // Trigger hotspot interaction
  const handleHotspot = useCallback(
    (spot: LevelHotspot) => {
      if (spot.kind === 'item' && spot.itemId) {
        const item = getItemById(spot.itemId);
        if (!item) return;
        if (save.inventory.includes(spot.itemId)) {
          pushToast(`Already collected: ${item.name}`);
          return;
        }
        advAudio.playPickup();
        const isCoin = item.rarity === 'coin';
        updateSave((prev) => ({
          ...prev,
          inventory: [...prev.inventory, item.id],
          collectedCoins: isCoin ? prev.collectedCoins + 1 : prev.collectedCoins,
          examinedSpots: prev.examinedSpots.includes(spot.id)
            ? prev.examinedSpots
            : [...prev.examinedSpots, spot.id],
        }));
        pushToast(`Found: ${item.name}`);
        return;
      }

      if (spot.kind === 'note' && spot.noteTitle && spot.noteText) {
        advAudio.playPickup();
        setNoteModal({ title: spot.noteTitle, text: spot.noteText });
        return;
      }

      if (spot.kind === 'puzzle' && spot.puzzleId) {
        if (spot.requiresPuzzle && !save.solvedPuzzles.includes(spot.requiresPuzzle)) {
          pushToast('Assemble the torn map on the desk first!');
          return;
        }
        if (save.solvedPuzzles.includes(spot.puzzleId) && spot.puzzleId !== 'vault_chest') {
          pushToast('Seal already unlocked! Open the Map to travel onward.');
          return;
        }
        setActivePuzzle(spot.puzzleId);
      }
    },
    [pushToast, save.inventory, save.solvedPuzzles, updateSave]
  );

  // Find closest glowing hotspot within interaction radius of the explorer
  const nearestHotspot = level.hotspots.find((spot) => {
    const dx = spot.x - save.playerX;
    const dy = spot.y - save.playerY;
    return Math.hypot(dx, dy) < 12;
  });

  // WASD / Arrow-key smooth explorer movement + E / Space interaction
  useEffect(() => {
    if (mode !== 'playing' || activePuzzle || showInventory || showMap || showSettings || noteModal) {
      keysHeld.current.clear();
      return;
    }

    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        keysHeld.current.add(k);
      } else if ((k === 'e' || k === ' ') && nearestHotspot) {
        e.preventDefault();
        handleHotspot(nearestHotspot);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysHeld.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);

    let rafId = 0;
    const tick = () => {
      const keys = keysHeld.current;
      let vx = 0;
      let vy = 0;
      if (keys.has('w') || keys.has('arrowup')) vy -= 0.55;
      if (keys.has('s') || keys.has('arrowdown')) vy += 0.55;
      if (keys.has('a') || keys.has('arrowleft')) vx -= 0.55;
      if (keys.has('d') || keys.has('arrowright')) vx += 0.55;

      if (vx !== 0 || vy !== 0) {
        const now = performance.now();
        if (now - lastStepAudio.current > 360) {
          advAudio.playStep();
          lastStepAudio.current = now;
        }
        setSave((prev) => ({
          ...prev,
          playerX: Math.max(8, Math.min(92, prev.playerX + vx)),
          playerY: Math.max(24, Math.min(89, prev.playerY + vy)),
        }));
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.cancelAnimationFrame(rafId);
    };
  }, [activePuzzle, handleHotspot, mode, nearestHotspot, noteModal, showInventory, showMap, showSettings]);

  const handleSceneClickToWalk = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(24, Math.min(89, ((e.clientY - rect.top) / rect.height) * 100));
    advAudio.playStep();
    updateSave((prev) => ({ ...prev, playerX: x, playerY: y }));
  };

  const handleCombine = (itemA: string, itemB: string): { ok: boolean; message: string } => {
    const recipe = COMBINE_RECIPES.find(
      (r) =>
        (r.itemA === itemA && r.itemB === itemB) ||
        (r.itemA === itemB && r.itemB === itemA)
    );
    if (!recipe) {
      return { ok: false, message: 'These two relics do not fit together. Try pairing a key with a gem, or two glowing stones!' };
    }
    if (save.inventory.includes(recipe.resultId)) {
      return { ok: false, message: 'You already crafted this item.' };
    }
    advAudio.playPuzzleSolved();
    updateSave((prev) => ({
      ...prev,
      inventory: [...prev.inventory, recipe.resultId],
      usedRecipes: [...prev.usedRecipes, recipe.id],
    }));
    pushToast(`Crafted: ${getItemById(recipe.resultId)?.name}`);
    return { ok: true, message: recipe.message };
  };

  const handlePuzzleSolved = (puzzleId: PuzzleType) => {
    setActivePuzzle(null);
    if (puzzleId === 'vault_chest') {
      advAudio.playChestOpen();
      updateSave((prev) => ({
        ...prev,
        solvedPuzzles: prev.solvedPuzzles.includes(puzzleId)
          ? prev.solvedPuzzles
          : [...prev.solvedPuzzles, puzzleId],
        treasureOpened: true,
      }));
      setMode('ending');
      return;
    }

    advAudio.playPuzzleSolved();
    const nextLevel =
      puzzleId === 'riddle'
        ? 2
        : puzzleId === 'forest_symbols'
        ? 3
        : puzzleId === 'cave_numbers'
        ? 4
        : puzzleId === 'temple_cipher'
        ? 5
        : save.unlockedLevel;

    updateSave((prev) => ({
      ...prev,
      solvedPuzzles: prev.solvedPuzzles.includes(puzzleId)
        ? prev.solvedPuzzles
        : [...prev.solvedPuzzles, puzzleId],
      unlockedLevel: Math.max(prev.unlockedLevel, nextLevel) as LevelId,
      currentLevel: puzzleId === 'map_drag' ? prev.currentLevel : (nextLevel as LevelId),
      playerX: 48,
      playerY: 78,
    }));

    if (puzzleId === 'map_drag') {
      pushToast('Map restored! Now click the lantern to solve the Cartographer’s Riddle.');
    } else {
      pushToast(`Stage ${nextLevel} unlocked: ${getLevelById(nextLevel).title}!`);
    }
  };

  const handleStartNew = () => {
    advAudio.start();
    clearAdvSave();
    const fresh = createFreshSave();
    setSave(fresh);
    persistAdvSave(fresh);
    setHasSave(true);
    setMode('playing');
  };

  const handleContinue = () => {
    advAudio.start();
    const loaded = loadAdvSave();
    if (loaded) setSave(loaded);
    setMode('playing');
  };

  // ==================== MAIN MENU ====================
  if (mode === 'menu') {
    return (
      <>
        <AdventureMenu
          hasSave={hasSave}
          unlockedLevel={save.unlockedLevel}
          collectedCoins={save.collectedCoins}
          onStart={handleStartNew}
          onContinue={handleContinue}
          onOpenCollection={() => {
            advAudio.start();
            setMode('playing');
            setShowInventory(true);
          }}
          onOpenMap={() => {
            advAudio.start();
            setMode('playing');
            setShowMap(true);
          }}
          onOpenSettings={() => setShowSettings(true)}
        />
        {showSettings && (
          <TreasureSettingsModal
            settings={audio}
            onUpdate={setAudio}
            onResetGame={
              hasSave
                ? () => {
                    clearAdvSave();
                    setSave(createFreshSave());
                    setHasSave(false);
                    setShowSettings(false);
                  }
                : undefined
            }
            onClose={() => setShowSettings(false)}
          />
        )}
      </>
    );
  }

  // ==================== GRAND FINALE ENDING ====================
  if (mode === 'ending') {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0E1E16] px-6 py-12">
        <img
          src={ADV_IMAGES.level5}
          alt="Golden treasure vault sanctuary"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1E16]/75 via-[#211A0E]/75 to-[#0E1E16]/95" />

        <div className="relative z-10 max-w-2xl w-full rounded-2xl parchment-card p-8 sm:p-10 text-center space-y-5 animate-chest-burst">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#3D2817] border-2 border-[#F6CF6B] flex items-center justify-center shadow-lg">
            <Sparkles className="w-8 h-8 text-[#F6CF6B]" />
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.28em] text-[#8E5718]">
            The Unexpected Secret Revealed
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#2F1D0E]">
            The Living Atlas
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#462F1B]">
            As the gilded lid swings open, warm golden light floods the sanctuary. Inside is no mere hoard of coins—it is Cartographer Mateo’s <strong>Living Seed Atlas & Eternal Compass</strong>, a preserved star-chart mapping every fragile ancient sanctuary on Earth.
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-[#462F1B]">
            From the turquoise arch steps <strong>Captain Lyra Vesper</strong>, smiling warmly. She was never trying to steal the treasure—as Mateo’s descendant, she was testing whether a worthy new Keeper could solve the trials. Together, you close the brass latch and vow to protect the hidden world.
          </p>

          <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#9E7742]/40 font-mono-tabular">
            <div>
              <div className="text-2xl font-bold text-[#23523B]">{save.collectedCoins}/5</div>
              <div className="text-[11px] uppercase text-[#6B4B24]">Sun Coins</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#9C5B1A]">{save.inventory.length}</div>
              <div className="text-[11px] uppercase text-[#6B4B24]">Relics Found</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#1B667D]">{save.hintsUsed}</div>
              <div className="text-[11px] uppercase text-[#6B4B24]">Hints Used</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleStartNew}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1D4634] hover:bg-[#265A43] text-[#FFF1CF] font-bold text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="px-6 py-3 rounded-xl bg-[#583920] hover:bg-[#6E4829] text-[#FFF1CF] font-bold text-sm"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PLAYABLE ADVENTURE STAGE ====================
  return (
    <div className="min-h-screen flex flex-col bg-[#0D1E17] text-[#F4E7CA]">
      {/* Compact Adventure HUD */}
      <header className="sticky top-0 z-30 bg-[#10241B]/92 backdrop-blur-md border-b border-[#274B3A]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="p-2 rounded-lg bg-[#193628] hover:bg-[#234C38] text-[#E8D5AA] shrink-0"
              aria-label="Return to menu"
            >
              <Home className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-mono text-[#F6CF6B]">
                <span>LEVEL {level.id}/5</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{level.subtitle}</span>
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-[#FFF2D4] truncate">
                {level.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2B1D12] border border-[#8E693A]/60 text-xs font-mono-tabular text-[#F6CF6B]">
              <Coins className="w-3.5 h-3.5" />
              <span>{save.collectedCoins}/5</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setHintBanner(level.hint);
                updateSave((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A392B] hover:bg-[#244E3B] border border-[#3E7058] text-xs font-semibold text-[#F4E6C8]"
              title="Show hint for this level"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#F6CF6B]" />
              <span className="hidden md:inline">Hint</span>
            </button>

            <button
              type="button"
              onClick={() => setShowInventory(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3D2817] hover:bg-[#52351F] border border-[#B5893C]/65 text-xs font-bold text-[#FFF0CA]"
            >
              <Backpack className="w-3.5 h-3.5 text-[#F6CF6B]" />
              <span>Satchel ({save.inventory.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMap(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#184B5E] hover:bg-[#21637C] border border-[#46B6CF]/50 text-xs font-bold text-[#E6F8FC]"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Map</span>
            </button>

            <button
              type="button"
              onClick={() => setAudio((a) => ({ ...a, muted: !a.muted }))}
              className="p-2 rounded-lg bg-[#193628] border border-[#305946] text-[#F4E6C8]"
              aria-label={audio.muted ? 'Unmute audio' : 'Mute audio'}
            >
              {audio.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="hidden sm:flex p-2 rounded-lg bg-[#193628] border border-[#305946] text-[#F4E6C8]"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Interactive Exploration Canvas */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-4 space-y-3.5">
        {hintBanner && (
          <div className="flex items-start justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#2E2312] border border-[#D9A23E]/60 text-xs sm:text-sm text-[#FFE7A6]">
            <span><strong>Explorer Hint:</strong> {hintBanner}</span>
            <button
              type="button"
              onClick={() => setHintBanner(null)}
              className="text-xs font-bold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div
          onClick={handleSceneClickToWalk}
          className="relative w-full aspect-[16/9] max-h-[70vh] mx-auto rounded-2xl overflow-hidden border-2 border-[#7E5B2D]/65 shadow-2xl bg-[#0D1A14] cursor-crosshair select-none"
        >
          <img
            src={level.image}
            alt={level.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 adventure-vignette pointer-events-none" />

          {/* Glowing firefly sparkles */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {[
              ['20%', '35%', '0s'],
              ['55%', '28%', '1.5s'],
              ['78%', '44%', '2.2s'],
            ].map(([left, top, delay], idx) => (
              <span
                key={idx}
                className="absolute w-1.5 h-1.5 rounded-full bg-[#FFE28A] shadow-[0_0_10px_#FFE28A] animate-firefly"
                style={{ left, top, animationDelay: delay }}
              />
            ))}
          </div>

          {/* Interactive World Objects / Puzzles */}
          {level.hotspots.map((spot) => {
            const collected = spot.itemId ? save.inventory.includes(spot.itemId) : false;
            const solved = spot.puzzleId ? save.solvedPuzzles.includes(spot.puzzleId) : false;
            const locked =
              Boolean(spot.requiresPuzzle) && !save.solvedPuzzles.includes(spot.requiresPuzzle!);

            return (
              <button
                key={spot.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleHotspot(spot);
                }}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 focus-visible:outline-none"
                aria-label={spot.label}
              >
                {!collected && !solved && (
                  <span
                    className={`absolute inset-0 w-11 h-11 -m-1 rounded-full border-2 animate-glow-ring ${
                      spot.kind === 'puzzle'
                        ? 'border-[#56CBE3]'
                        : 'border-[#F6CF6B]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative flex items-center justify-center w-9 h-9 rounded-full border-2 shadow-xl transition-transform group-hover:scale-115 ${
                    collected || solved
                      ? 'bg-[#174A34]/90 border-[#68E3A5] text-[#D8FCEA]'
                      : locked
                      ? 'bg-[#2C241B]/90 border-[#8C7A62] text-[#CBBBA0]'
                      : spot.kind === 'puzzle'
                      ? 'bg-[#124A5C]/92 border-[#56CBE3] text-[#E6F9FF]'
                      : spot.kind === 'note'
                      ? 'bg-[#4B2F18]/92 border-[#E5B44B] text-[#FFEFC2]'
                      : 'bg-[#543712]/92 border-[#F6CF6B] text-[#FFF3C7]'
                  }`}
                >
                  {collected || solved ? (
                    <Check className="w-4 h-4" />
                  ) : locked ? (
                    <Lock className="w-4 h-4" />
                  ) : spot.kind === 'puzzle' ? (
                    <KeyRound className="w-4 h-4" />
                  ) : spot.kind === 'note' ? (
                    <ScrollText className="w-4 h-4" />
                  ) : (
                    <Compass className="w-4 h-4" />
                  )}
                </span>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-11 px-2.5 py-1 rounded bg-[#1E140B]/92 border border-[#B5893C]/70 text-[11px] font-bold text-[#FFF1CF] whitespace-nowrap shadow-xl">
                  {spot.label}
                </span>
              </button>
            );
          })}

          {/* Playable Explorer Avatar (WASD / Arrow / Click-to-Walk) */}
          <div
            style={{
              left: `${save.playerX}%`,
              top: `${save.playerY}%`,
              transition: 'left 90ms linear, top 90ms linear',
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
            aria-hidden="true"
          >
            {/* Warm lantern glow beneath explorer */}
            <div className="w-12 h-12 rounded-full bg-[#F6CF6B]/25 blur-md absolute -inset-1" />
            <div className="relative w-8 h-8 rounded-full bg-[#5C3B22] border-2 border-[#F6CF6B] shadow-[0_4px_14px_rgba(0,0,0,0.65)] flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-[#FFE28A]" />
            </div>
            {nearestHotspot && (
              <span className="mt-1 px-2 py-0.5 rounded bg-[#1A120A]/92 border border-[#F6CF6B]/70 text-[10px] font-mono text-[#FFE6A3] whitespace-nowrap">
                [E] {nearestHotspot.label}
              </span>
            )}
          </div>

          {/* Story intro caption */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
            <p className="text-xs sm:text-sm text-[#FFF2D4] bg-[#14231B]/82 backdrop-blur-sm border border-[#E5B44B]/30 px-4 py-2 rounded-xl max-w-2xl leading-relaxed">
              {level.storyIntro}
            </p>
            <div className="hidden md:block px-3 py-1.5 rounded-lg bg-[#14231B]/82 border border-white/10 text-[11px] font-mono text-[#C8DEC9]">
              WASD / Arrows · Click to Walk
            </div>
          </div>
        </div>

        {/* Bottom quick-interaction strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {level.hotspots.map((spot) => {
              const done =
                (spot.itemId && save.inventory.includes(spot.itemId)) ||
                (spot.puzzleId && save.solvedPuzzles.includes(spot.puzzleId));
              return (
                <button
                  key={`strip-${spot.id}`}
                  type="button"
                  onClick={() => handleHotspot(spot)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    done
                      ? 'bg-[#173D2B] border-[#4CA87B]/60 text-[#A8ECC8]'
                      : 'bg-[#162C22] border-[#305946] text-[#F0E2C2] hover:border-[#F6CF6B]'
                  }`}
                >
                  {done && <Check className="w-3 h-3" />}
                  <span>{spot.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#9ABDA8]">{level.objectiveSummary}</p>
        </div>
      </main>

      {/* Modals */}
      {activePuzzle && (
        <PuzzleModal
          puzzleId={activePuzzle}
          inventory={save.inventory}
          onSolved={handlePuzzleSolved}
          onUseHint={() => updateSave((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }))}
          onClose={() => setActivePuzzle(null)}
        />
      )}

      {showInventory && (
        <InventoryDrawer
          inventory={save.inventory}
          collectedCoins={save.collectedCoins}
          onCombine={handleCombine}
          onClose={() => setShowInventory(false)}
        />
      )}

      {showMap && (
        <TreasureMapModal
          currentLevel={save.currentLevel}
          unlockedLevel={save.unlockedLevel}
          solvedPuzzles={save.solvedPuzzles}
          onSelectLevel={(lvl) => {
            updateSave((prev) => ({
              ...prev,
              currentLevel: lvl,
              playerX: 48,
              playerY: 76,
            }));
            setShowMap(false);
          }}
          onClose={() => setShowMap(false)}
        />
      )}

      {showSettings && (
        <TreasureSettingsModal
          settings={audio}
          onUpdate={setAudio}
          onResetGame={() => {
            clearAdvSave();
            const fresh = createFreshSave();
            setSave(fresh);
            persistAdvSave(fresh);
            setShowSettings(false);
            pushToast('Expedition reset to Sunset Cove.');
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {noteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07110C]/80 backdrop-blur-sm"
          onClick={() => setNoteModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl parchment-card p-6 space-y-3 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#2F1D0E]">{noteModal.title}</h3>
            <p className="text-sm leading-relaxed text-[#4A321B]">{noteModal.text}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setNoteModal(null)}
                className="px-4 py-2 rounded-lg bg-[#3D2817] hover:bg-[#52361F] text-[#FFF1CF] text-xs font-bold"
              >
                Close Journal
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-xl bg-[#1E140B]/95 border border-[#E5B44B] text-xs font-semibold text-[#FFE9B0] shadow-2xl animate-toast"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
