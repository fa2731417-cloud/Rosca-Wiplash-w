import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, Shuffle, RotateCcw } from 'lucide-react';
import {
  MEMBER_MAP,
  createFreshRoscaSlices,
  type CollectionEntry,
  type MemberId,
  type SliceItem,
} from './data/members';
import { roscaAudio } from './audio/roscaAudio';
import { RoscaBoard } from './components/RoscaBoard';
import { EffectsCanvas, type EffectsHandle } from './components/EffectsCanvas';
import { RevealCardModal } from './components/RevealCardModal';
import { BandShowcase } from './components/BandShowcase';

const STORAGE_KEY_HISTORY = 'wiplash-rosca-virtual-history-v2';

function loadHistory(): CollectionEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.memberId in MEMBER_MAP);
  } catch {
    return [];
  }
}

export default function App() {
  const [slices, setSlices] = useState<SliceItem[]>(() => createFreshRoscaSlices());
  const [cuttingIndex, setCuttingIndex] = useState<number | null>(null);
  const [revealedSlice, setRevealedSlice] = useState<SliceItem | null>(null);
  const [bakeKey, setBakeKey] = useState(0);
  const [history, setHistory] = useState<CollectionEntry[]>(() => loadHistory());
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);

  const effectsRef = useRef<EffectsHandle | null>(null);
  const userToggledMusicRef = useRef(false);
  const revealTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    return () => {
      if (revealTimeoutRef.current !== null) {
        window.clearTimeout(revealTimeoutRef.current);
      }
      roscaAudio.stopMusic();
    };
  }, []);

  const discoveredIds = useMemo(() => {
    const set = new Set<MemberId>();
    for (const entry of history) set.add(entry.memberId);
    for (const s of slices) {
      if (s.cutAt) set.add(s.memberId);
    }
    return set;
  }, [history, slices]);

  const cutCount = slices.filter((s) => Boolean(s.cutAt)).length;
  const remainingSlices = slices.filter((s) => !s.cutAt);

  const handleToggleMusic = () => {
    userToggledMusicRef.current = true;
    const playing = roscaAudio.toggleMusic();
    setIsMusicPlaying(playing);
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    roscaAudio.setVolume(next);
  };

  const handleSliceClick = (slice: SliceItem, clientX: number, clientY: number) => {
    // If already cut, reopen that slice's keepsake card
    if (slice.cutAt) {
      roscaAudio.playHoverTick();
      setRevealedSlice(slice);
      return;
    }

    if (cuttingIndex !== null) return;

    // Gently start the Día de Reyes music on first slice if user hasn't manually muted
    if (!userToggledMusicRef.current && !roscaAudio.getIsPlaying()) {
      roscaAudio.startMusic();
      setIsMusicPlaying(true);
    }

    setCuttingIndex(slice.index);
    roscaAudio.playSliceCut();
    effectsRef.current?.burstCrumbs(clientX, clientY);

    const cutTime = new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const updatedSlice: SliceItem = {
      ...slice,
      cutAt: cutTime,
    };

    if (revealTimeoutRef.current !== null) {
      window.clearTimeout(revealTimeoutRef.current);
    }

    revealTimeoutRef.current = window.setTimeout(() => {
      setSlices((prev) => prev.map((s) => (s.index === slice.index ? updatedSlice : s)));
      setCuttingIndex(null);

      const member = MEMBER_MAP[slice.memberId];
      roscaAudio.playRevealFanfare(slice.isTamales);
      effectsRef.current?.celebrateReveal(member.accent, slice.isTamales);

      setHistory((prev) => [
        {
          id: `${Date.now()}-${slice.index}`,
          memberId: slice.memberId,
          sliceNumber: slice.index + 1,
          isTamales: slice.isTamales,
          message: slice.message,
          editionLabel: slice.editionLabel,
          timestamp: cutTime,
        },
        ...prev,
      ]);

      setRevealedSlice(updatedSlice);
    }, 340);
  };

  const handleRandomSlice = () => {
    if (cuttingIndex !== null) return;
    if (remainingSlices.length === 0) {
      handleBakeNew();
      return;
    }
    const pick = remainingSlices[Math.floor(Math.random() * remainingSlices.length)];
    handleSliceClick(pick, window.innerWidth * 0.5, window.innerHeight * 0.44);
  };

  const handleBakeNew = () => {
    if (revealTimeoutRef.current !== null) {
      window.clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
    setRevealedSlice(null);
    setCuttingIndex(null);
    setSlices(createFreshRoscaSlices());
    setBakeKey((k) => k + 1);
    roscaAudio.playBakeNew();
    effectsRef.current?.burstCrumbs(window.innerWidth * 0.5, window.innerHeight * 0.42);
  };

  const handleInspectMember = (memberId: MemberId) => {
    const matchingSlice = slices.find((s) => s.memberId === memberId && s.cutAt);
    if (matchingSlice) {
      setRevealedSlice(matchingSlice);
      return;
    }
    const historyEntry = history.find((h) => h.memberId === memberId);
    if (historyEntry) {
      setRevealedSlice({
        index: historyEntry.sliceNumber - 1,
        memberId: historyEntry.memberId,
        isTamales: historyEntry.isTamales,
        message: historyEntry.message,
        editionLabel: historyEntry.editionLabel,
        cutAt: historyEntry.timestamp,
      });
      return;
    }
    // Member still undiscovered — gently guide back up to the rosca
    document.getElementById('rosca')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Ambient candlelight motes, crumb bursts & confetti */}
      <EffectsCanvas ref={effectsRef} />

      {/* Top Bar Contract: 1-line wordmark, clean nav links, 1 primary action */}
      <header className="sticky top-0 z-30 border-b border-[#36293d]/80 bg-[#161019]/82 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-8 px-6">
          <a
            href="#rosca"
            className="font-display text-xl font-semibold tracking-tight text-[#f5ede0] whitespace-nowrap shrink-0"
          >
            Wiplash Rosca Virtual
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#c2b2a3] md:flex">
            <a
              href="#rosca"
              className="transition-colors hover:text-[#f6cf7f] whitespace-nowrap shrink-0"
            >
              La Rosca
            </a>
            <a
              href="#integrantes"
              className="transition-colors hover:text-[#f6cf7f] whitespace-nowrap shrink-0"
            >
              Integrantes
            </a>
            <a
              href="#coleccion"
              className="transition-colors hover:text-[#f6cf7f] whitespace-nowrap shrink-0"
            >
              Historial
            </a>
          </nav>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={isMusicPlaying ? 'Pausar música festiva' : 'Escuchar música de rosca de reyes'}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48] ${
              isMusicPlaying
                ? 'bg-[#e8ae48] text-[#161019] hover:bg-[#f6cf7f]'
                : 'border border-[#e8ae48]/50 bg-[#211826] text-[#f6cf7f] hover:bg-[#e8ae48] hover:text-[#161019]'
            }`}
          >
            {isMusicPlaying ? (
              <>
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span className="eq-bar-1 h-full w-[2px] rounded-full bg-current" />
                  <span className="eq-bar-2 h-full w-[2px] rounded-full bg-current" />
                  <span className="eq-bar-3 h-full w-[2px] rounded-full bg-current" />
                </span>
                <span>Pausar música</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Escuchar música</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main className="relative z-10">
        {/* Dominant Hero Stage: Interactive Rosca de Reyes */}
        <section
          id="rosca"
          className="mx-auto flex w-full max-w-[1120px] flex-col items-center px-6 pb-16 pt-10 md:pt-14"
        >
          <div className="max-w-2xl text-center">
            <h1 className="font-display text-[clamp(2.35rem,4.5vw,3.85rem)] font-semibold leading-[1.08] tracking-tight text-[#fff6e8] text-balance">
              Parte la rosca de Reyes
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#c2b2a3] sm:text-base">
              Elige una rebanada para cortarla y descubre qué integrante de Wiplash te salió escondido.
            </p>
          </div>

          {/* Interactive SVG Rosca Centerpiece */}
          <div className="mt-6 w-full animate-float-slow">
            <RoscaBoard
              slices={slices}
              cuttingIndex={cuttingIndex}
              bakeKey={bakeKey}
              onSliceClick={handleSliceClick}
            />
          </div>

          {/* Compact functional action toolbar below the platter */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRandomSlice}
              disabled={cuttingIndex !== null}
              className="flex items-center gap-2 rounded-lg bg-[#e8ae48] px-5 py-2.5 text-sm font-semibold text-[#161019] transition-colors hover:bg-[#f6cf7f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48] whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{remainingSlices.length > 0 ? 'Partir al azar' : 'Hornear otra vez'}</span>
            </button>

            <button
              type="button"
              onClick={handleBakeNew}
              disabled={cuttingIndex !== null}
              className="flex items-center gap-2 rounded-lg border border-[#3d2f45] bg-[#211826]/80 px-5 py-2.5 text-sm font-medium text-[#f5ede0] transition-colors hover:border-[#e8ae48]/55 hover:text-[#f6cf7f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hornear nueva</span>
            </button>
          </div>

          {/* Quiet unboxed status line + unobtrusive volume control */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#c2b2a3]">
            <span className="tabular-nums">
              {cutCount} / {slices.length} rebanadas partidas
            </span>
            <span aria-hidden="true" className="text-[#5e4a66]">·</span>
            <span className="tabular-nums">
              {discoveredIds.size} / 4 integrantes encontrados
            </span>
            {isMusicPlaying && (
              <>
                <span aria-hidden="true" className="text-[#5e4a66]">·</span>
                <label className="flex items-center gap-2 text-[#d9cbbd]">
                  <VolumeX className="sr-only" />
                  <span>Volumen</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    aria-label="Volumen de la música"
                    className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-[#3d2f45] accent-[#e8ae48]"
                  />
                </label>
              </>
            )}
          </div>

          {remainingSlices.length === 0 && (
            <p className="mt-4 text-center font-display text-lg text-[#f6cf7f]">
              ¡Se acabó la rosca! Hornea una nueva para seguir repartiendo tamales.
            </p>
          )}
        </section>

        {/* Band Showcase & Slice History */}
        <BandShowcase
          discoveredIds={discoveredIds}
          history={history}
          onInspectMember={handleInspectMember}
          onClearHistory={handleClearHistory}
        />
      </main>

      <footer className="border-t border-[#36293d]/80 py-8 text-center text-xs text-[#a593a8]">
        <div className="mx-auto max-w-[1120px] px-6">
          Wiplash Rosca Virtual · Feliz Día de Reyes
        </div>
      </footer>

      {/* Reveal celebration keepsake card */}
      <RevealCardModal
        slice={revealedSlice}
        onClose={() => setRevealedSlice(null)}
        onCutAnother={() => {
          setRevealedSlice(null);
          if (remainingSlices.length > 0) {
            window.setTimeout(() => {
              const pick = remainingSlices[Math.floor(Math.random() * remainingSlices.length)];
              handleSliceClick(pick, window.innerWidth * 0.5, window.innerHeight * 0.44);
            }, 140);
          }
        }}
        hasRemainingSlices={remainingSlices.length > 0}
      />
    </div>
  );
}
