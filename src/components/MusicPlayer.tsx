"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const MUSIC_SRC = "/music/bgm.mp3";
const VOLUME_KEY = "cc-music-volume-v2";
const MUTED_KEY = "cc-music-muted";

export default function MusicPlayer() {
  const pathname = usePathname();
  const audioRef = useRef<HTMLAudioElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(20);
  const [muted, setMuted] = useState(false);
  const [available, setAvailable] = useState(true);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const playedOnceRef = useRef(false);

  // Muat preferensi volume/mute tersimpan
  useEffect(() => {
    try {
      const storedVolume = localStorage.getItem(VOLUME_KEY);
      const storedMuted = localStorage.getItem(MUTED_KEY);
      if (storedVolume !== null) {
        const n = Number(storedVolume);
        if (Number.isFinite(n)) setVolume(Math.min(100, Math.max(0, Math.round(n))));
      }
      if (storedMuted !== null) setMuted(storedMuted === "1");
    } catch {
      // localStorage tidak tersedia — pakai default
    }
    setPrefsLoaded(true);
  }, []);

  // Terapkan volume/mute ke audio + simpan preferensi
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume / 100;
      audio.muted = muted;
    }
    try {
      localStorage.setItem(VOLUME_KEY, String(volume));
      localStorage.setItem(MUTED_KEY, muted ? "1" : "0");
    } catch {
      // abaikan
    }
  }, [volume, muted]);

  const isAdmin = Boolean(pathname?.startsWith("/admin"));

  // Panel volume terbuka otomatis tiap musik mulai play (klik maupun autoplay)
  useEffect(() => {
    if (playing) setOpen(true);
  }, [playing]);

  // Auto-hide panel tanpa pause — timer di-reset saat volume/mute diubah
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setOpen(false), 3000);
    return () => window.clearTimeout(t);
  }, [open, volume, muted]);

  // Klik di luar area kontrol → tutup panel (tanpa pause)
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Auto-play: coba langsung saat halaman dimuat; kalau diblokir browser
  // (mis. iOS), mulai otomatis pada gesture pertama (klik/tombol di mana pun).
  // Listener dilepas begitu play() berhasil sekali — setelah pause manual,
  // musik tidak akan nyala lagi sendirinya.
  useEffect(() => {
    if (!prefsLoaded || !available || isAdmin) return;

    let disposed = false;

    // Gesture yang berasal dari kontrol musik sendiri (tombol utama/mute/slider)
    // ditangani oleh handler masing-masing — jangan diproses fallback ini,
    // agar tidak terjadi race play lalu langsung pause pada klik pertama.
    function inPlayer(e: Event): boolean {
      return (
        e.target instanceof Node && wrapRef.current !== null && wrapRef.current.contains(e.target)
      );
    }

    function remove() {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    }

    function start() {
      if (disposed || playedOnceRef.current) {
        remove();
        return;
      }
      const audio = audioRef.current;
      if (!audio) return;
      void audio
        .play()
        .then(() => {
          if (disposed) return;
          playedOnceRef.current = true;
          setPlaying(true);
          remove();
        })
        .catch(() => {
          if (!disposed) setPlaying(false);
        });
    }

    function onPointerDown(e: PointerEvent) {
      if (inPlayer(e)) return;
      start();
    }

    function onKeyDown(e: KeyboardEvent) {
      if (inPlayer(e)) return;
      start();
    }

    start();
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      disposed = true;
      remove();
    };
  }, [prefsLoaded, available, isAdmin]);

  const tryPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      playedOnceRef.current = true;
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !available) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      setOpen(false);
      return;
    }
    setOpen(true);
    void tryPlay();
  }, [available, playing, tryPlay]);

  if (isAdmin) return null;
  if (!available) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        loop
        preload="metadata"
        onEnded={() => {
          // Pengaman loop untuk browser lama yang mengabaikan atribut loop
          const audio = audioRef.current;
          if (!audio) return;
          audio.currentTime = 0;
          void audio.play().catch(() => undefined);
        }}
        onError={() => setAvailable(false)}
      />

      <div
        ref={wrapRef}
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-50 flex items-center gap-2"
      >
        {/* Panel volume (muncul otomatis saat play, auto-hide) */}
        <div
          aria-hidden={!open}
          className={`flex items-center gap-3 rounded-xl border border-paper-line bg-white/95 px-3 py-2 shadow-soft backdrop-blur transition-all duration-300 motion-safe:ease-out ${
            open
              ? "translate-x-0 opacity-100"
              : "pointer-events-none translate-x-3 opacity-0"
          }`}
        >
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume musik"
            className="h-2 w-24 cursor-pointer accent-brand sm:w-32"
          />

          <span
            aria-hidden
            className="w-7 text-right text-xs font-semibold tabular-nums text-ink-soft"
          >
            {volume}
          </span>
        </div>

        {/* Tombol mute sendiri (di luar panel) */}
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-pressed={muted}
          aria-label={muted ? "Aktifkan suara" : "Bisukan musik"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper-line bg-white text-ink-soft shadow-soft transition hover:bg-paper-muted hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            {muted ? (
              <>
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </>
            ) : (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </>
            )}
          </svg>
        </button>

        {/* Tombol utama: play (+buka panel) / pause (tutup panel) */}
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          aria-expanded={open}
          className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-soft transition hover:bg-brand-soft"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            {playing ? (
              <>
                <path d="M9 5v14" />
                <path d="M15 5v14" />
              </>
            ) : (
              <>
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </>
            )}
          </svg>
        </button>
      </div>
    </>
  );
}
