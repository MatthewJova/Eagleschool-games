"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { contrastText } from "@/lib/color";

export type GameCard = {
  id: number;
  title: string | null;
  content: string | null;
  frontImage: string | null;
  backImage: string | null;
  sortOrder: number;
};

type Props = {
  categoryName: string;
  accentColor: string;
  coverImage: string | null;
  cards: GameCard[];
};

const OPEN_BATCH_SIZE = 8;
const OPEN_BATCH_DELAY_MS = 70;
const DEAL_STAGGER_MS = 40;
const DEAL_MAX_DELAY_MS = 600;

function fisherYates<T>(input: T[]): T[] {
  const arr = input.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const SHUFFLE_MAX_ATTEMPTS = 8;

function countStayed(original: number[], candidate: number[]): number {
  let stayed = 0;
  for (let i = 0; i < original.length; i++) {
    if (original[i] === candidate[i]) stayed++;
  }
  return stayed;
}

// Kocok ulang sampai minimal 2/3 kartu berpindah (maks 8 percobaan, pakai hasil terbaik)
// agar hasil kocokan selalu terasa berbeda dari urutan sebelumnya.
function shuffleMeaningful(input: number[]): number[] {
  const target = Math.ceil((input.length * 2) / 3);
  let best = fisherYates(input);
  let bestMoved = input.length - countStayed(input, best);
  for (let attempt = 0; attempt < SHUFFLE_MAX_ATTEMPTS && bestMoved < target; attempt++) {
    const candidate = fisherYates(input);
    const moved = input.length - countStayed(input, candidate);
    if (moved > bestMoved) {
      best = candidate;
      bestMoved = moved;
    }
  }
  return best;
}

export default function GameBoard({ categoryName, accentColor, coverImage, cards }: Props) {
  const originalOrder = useMemo(() => cards.map((c) => c.id), [cards]);
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const [order, setOrder] = useState<number[]>(originalOrder);
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
  const [status, setStatus] = useState("Ketuk kartu untuk membuka.");
  const [shuffleToken, setShuffleToken] = useState(0);
  const timersRef = useRef<number[]>([]);
  const textOnAccent = useMemo(() => contrastText(accentColor), [accentColor]);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const openCount = flipped.size;
  const allOpen = cards.length > 0 && openCount === cards.length;

  const toggleCard = useCallback((id: number) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleShuffle = useCallback(() => {
    if (cards.length < 2) return;
    clearTimers();
    setFlipped(new Set());
    setOrder((prev) => shuffleMeaningful(prev));
    setShuffleToken((t) => t + 1);
    setStatus("Kartu dikocok. Urutan baru!");
  }, [cards.length, clearTimers]);

  const handleOpenAll = useCallback(() => {
    clearTimers();
    setStatus("Membuka semua kartu...");
    setOrder((currentOrder) => {
      currentOrder.forEach((id, index) => {
        const t = window.setTimeout(
          () => {
            setFlipped((prev) => {
              if (prev.has(id)) return prev;
              const next = new Set(prev);
              next.add(id);
              return next;
            });
          },
          Math.floor(index / OPEN_BATCH_SIZE) * OPEN_BATCH_DELAY_MS,
        );
        timersRef.current.push(t);
      });
      const doneAt =
        Math.ceil(currentOrder.length / OPEN_BATCH_SIZE) * OPEN_BATCH_DELAY_MS + 100;
      const done = window.setTimeout(() => setStatus("Semua kartu terbuka."), doneAt);
      timersRef.current.push(done);
      return currentOrder;
    });
  }, [clearTimers]);

  const handleCloseAll = useCallback(() => {
    clearTimers();
    setFlipped(new Set());
    setStatus("Semua kartu ditutup.");
  }, [clearTimers]);

  const handleReset = useCallback(() => {
    clearTimers();
    setOrder(originalOrder);
    setFlipped(new Set());
    setStatus("Permainan direset ke urutan awal.");
  }, [clearTimers, originalOrder]);

  if (cards.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-paper-line bg-white p-10 text-center">
        <p className="font-semibold">Belum ada kartu aktif di kategori ini.</p>
        <p className="mt-2 text-sm text-ink-faint">
          Admin dapat menambahkan kartu melalui dashboard.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-14 z-30 -mx-4 mb-6 border-b border-paper-line bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:top-16 sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 sm:gap-3">
          <p className="mr-auto text-sm font-medium text-ink-soft">
            <span className="font-bold text-ink">{openCount}</span>
            <span className="text-ink-faint"> / {cards.length} kartu terbuka</span>
          </p>
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex min-h-10 items-center rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-paper-muted"
          >
            Kocok Kartu
          </button>
          <button
            type="button"
            onClick={allOpen ? handleCloseAll : handleOpenAll}
            className="inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-soft"
          >
            {allOpen ? "Tutup Semua" : "Buka Semua"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-10 items-center rounded-xl border border-paper-line bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-paper-muted"
          >
            Reset
          </button>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>

      <div
        key={shuffleToken}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
      >
        {order.map((id, index) => {
          const card = byId.get(id);
          if (!card) return null;
          return (
            <CardTile
              key={id}
              card={card}
              index={index}
              accentColor={accentColor}
              textOnAccent={textOnAccent}
              categoryName={categoryName}
              coverImage={coverImage}
              isOpen={flipped.has(id)}
              onToggle={() => toggleCard(id)}
            />
          );
        })}
      </div>
    </div>
  );
}

type TileProps = {
  card: GameCard;
  index: number;
  accentColor: string;
  textOnAccent: string;
  categoryName: string;
  coverImage: string | null;
  isOpen: boolean;
  onToggle: () => void;
};

function CardTile({
  card,
  index,
  accentColor,
  textOnAccent,
  categoryName,
  coverImage,
  isOpen,
  onToggle,
}: TileProps) {
  const altText = card.title || card.content || `Kartu ${index + 1} kategori ${categoryName}`;
  // Kartu "dibagikan" berurutan kiri-kanan, atas-bawah; cap agar deck besar tetap cepat.
  const dealDelayMs = Math.min(index * DEAL_STAGGER_MS, DEAL_MAX_DELAY_MS);
  return (
    <div
      className="card-scene animate-deal-in"
      style={{ animationDelay: `${dealDelayMs}ms` }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isOpen}
        aria-label={isOpen ? `Tutup kartu ${index + 1}` : `Buka kartu ${index + 1}`}
        className="block aspect-[350/499] w-full rounded-2xl"
      >
        <div className={`card-inner ${isOpen ? "is-flipped" : ""}`}>
          {/* Sisi belakang kartu: cover kategori untuk semua kartu */}
          {coverImage ? (
            <span className="card-face block bg-paper-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImage}
                alt=""
                width={350}
                height={499}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </span>
          ) : (
            <span className="card-face flex flex-col items-center justify-between bg-stone-900 p-3 text-left">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/60 sm:text-[10px]">
                Conversation Starter Kit
              </span>
              <span
                className="rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wide text-ink sm:text-sm"
                style={{ backgroundColor: accentColor }}
              >
                {categoryName}
              </span>
              <span className="text-center text-[9px] uppercase tracking-[0.18em] text-white/45 sm:text-[10px]">
                Ketuk untuk membuka
              </span>
            </span>
          )}

          {/* Sisi depan kartu */}
          {card.frontImage ? (
            <span className="card-face card-face-flipped block bg-paper-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.frontImage}
                alt={altText}
                width={350}
                height={499}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </span>
          ) : (
            <span
              className="card-face card-face-flipped flex flex-col justify-between p-3 text-left sm:p-4"
              style={{ backgroundColor: accentColor, color: textOnAccent }}
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-70">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-balance text-center text-[15px] font-black leading-snug sm:text-lg">
                {card.content ?? altText}
              </span>
              <span className="self-end rounded-md border border-current px-2 py-1 text-[9px] font-bold uppercase tracking-wide opacity-80">
                {categoryName}
              </span>
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
