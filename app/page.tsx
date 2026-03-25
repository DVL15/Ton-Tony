"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";

const INSTAGRAM_URL = "https://www.instagram.com/tontony_off";
const TIKTOK_URL = "https://www.tiktok.com/@_tontony";

const BIENTOT = "BIENTÔT".split("");

/* ── Curseur custom ── */
function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const lag = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: MouseEvent) => { pos.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", move);
    let raf: number;
    const tick = () => {
      lag.current.x += (pos.current.x - lag.current.x) * 0.12;
      lag.current.y += (pos.current.y - lag.current.y) * 0.12;
      if (cursorRef.current)
        cursorRef.current.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;
      if (dotRef.current)
        dotRef.current.style.transform = `translate(${lag.current.x - 16}px, ${lag.current.y - 16}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="fixed top-0 left-0 w-2 h-2 bg-white rounded-full pointer-events-none z-[999]" style={{ willChange: "transform" }} />
      <div ref={dotRef} className="fixed top-0 left-0 w-8 h-8 border border-white/30 rounded-full pointer-events-none z-[998]" style={{ willChange: "transform" }} />
    </>
  );
}

/* ── Section avec parallax ── */
function ParallaxSection({ src, overlay, objectPosition = "center", children }: {
  src: string;
  overlay?: string;
  objectPosition?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section ref={ref} className="relative h-screen overflow-hidden flex items-center justify-center">
      {/* Background parallax */}
      <motion.div className="absolute inset-[-10%]" style={{ y }}>
        <Image src={src} alt="" fill priority className="object-cover" style={{ objectPosition }} sizes="100vw" />
      </motion.div>
      {/* Overlay */}
      <div className={`absolute inset-0 ${overlay ?? "bg-black/50"}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
      {/* Content */}
      <div className="relative z-10 w-full">{children}</div>
    </section>
  );
}

/* ── Icônes ── */
function InstagramIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
    </svg>
  );
}
function TikTokIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.17 8.17 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/>
    </svg>
  );
}

/* ── Bouton son ── */
function SoundButton() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  // Tente de lancer l'audio au premier interact
  const startAudio = useCallback(() => {
    if (started) return;
    setStarted(true);
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    audio.play().then(() => {
      setPlaying(true);
      // Fade in volume
      let vol = 0;
      const fade = setInterval(() => {
        vol = Math.min(vol + 0.04, 0.55);
        audio.volume = vol;
        if (vol >= 0.55) clearInterval(fade);
      }, 80);
    }).catch(() => {});
  }, [started]);

  useEffect(() => {
    window.addEventListener("click", startAudio, { once: true });
    window.addEventListener("scroll", startAudio, { once: true });
    return () => {
      window.removeEventListener("click", startAudio);
      window.removeEventListener("scroll", startAudio);
    };
  }, [startAudio]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (!started) { startAudio(); return; }
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play();
      setPlaying(true);
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/music.mp3" loop preload="auto" />
      <motion.button
        onClick={toggle}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-3 py-2 rounded-full border border-white/15 backdrop-blur-sm text-white/50 hover:text-white hover:border-white/30 transition-all duration-300"
        style={{ background: "rgba(0,0,0,0.3)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1 }}
        aria-label={playing ? "Couper le son" : "Activer le son"}
      >
        {playing ? (
          /* Barres animées */
          <div className="flex items-end gap-[2px] h-3">
            {[0, 0.2, 0.1].map((delay, i) => (
              <motion.span
                key={i}
                className="w-[2px] bg-white/70 rounded-full"
                animate={{ height: ["6px", "12px", "4px", "10px", "6px"] }}
                transition={{ duration: 0.9, repeat: Infinity, delay, ease: "easeInOut" }}
                style={{ display: "block" }}
              />
            ))}
          </div>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
          </svg>
        )}
        <span className="text-[10px] tracking-widest uppercase">
          {playing ? "Son" : "Son off"}
        </span>
      </motion.button>
    </>
  );
}

/* ── Scroll hint ── */
function ScrollHint() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const hide = () => { if (window.scrollY > 40) setVisible(false); };
    window.addEventListener("scroll", hide, { passive: true });
    return () => window.removeEventListener("scroll", hide);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ delay: 3, duration: 1 }}
        >
          <motion.div
            className="w-px h-10 bg-gradient-to-b from-white/0 to-white/50"
            animate={{ scaleY: [0, 1, 0], originY: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="text-white/30 text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Page ── */
export default function ComingSoon() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <>
      <CustomCursor />
      <SoundButton />

      {/* ── Section 1 — Hero ── */}
      <ParallaxSection src="/hero.jpg" overlay="bg-black/40">
        <div className="flex flex-col items-center gap-8 px-6 text-center max-w-md mx-auto">

          {/* Logo + halo */}
          <motion.div className="relative"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          >
            <motion.div
              className="absolute inset-0 blur-3xl"
              style={{ background: "radial-gradient(ellipse, rgba(255,255,255,0.15) 0%, transparent 70%)" }}
              animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <Image src="/logo.png" alt="Ton Tony" width={180} height={120} className="relative invert drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)]" priority />
          </motion.div>

          {/* BIENTÔT lettre par lettre */}
          <motion.div className="flex flex-col items-center gap-3" initial="hidden" animate="visible">
            <div className="w-12 h-px bg-white/30" />
            <div className="flex items-center gap-[0.15em]">
              {BIENTOT.map((letter, i) => (
                <motion.span key={i}
                  className="text-white/60 text-xs tracking-[0.3em] uppercase font-light"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.08, duration: 0.5, ease: "easeOut" }}
                >
                  {letter}
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Email */}
          <motion.div className="w-full"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form key="form" onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row gap-2 w-full"
                  exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
                >
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ton email pour être prévenu·e" required
                    className="flex-1 border border-white/15 text-white text-sm px-4 py-3 rounded-full backdrop-blur-sm placeholder:text-white/35 focus:border-white/40 transition-colors"
                    style={{ background: "rgba(255,255,255,0.06)" }}
                  />
                  <button type="submit" disabled={loading}
                    className="bg-white text-black text-sm font-medium px-6 py-3 rounded-full hover:bg-white/90 active:scale-95 transition-all disabled:opacity-60 whitespace-nowrap"
                  >
                    {loading ? "..." : "Notifie-moi"}
                  </button>
                </motion.form>
              ) : (
                <motion.p key="success" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="text-white/70 text-sm tracking-wide"
                >
                  Tu seras parmi les premiers. ✦
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Réseaux */}
          <motion.div className="flex items-center gap-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 2.4, duration: 0.9 }}
          >
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
              className="text-white/40 hover:text-white transition-colors duration-300" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <div className="w-px h-3 bg-white/15" />
            <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer"
              className="text-white/40 hover:text-white transition-colors duration-300" aria-label="TikTok">
              <TikTokIcon />
            </a>
          </motion.div>
        </div>

        <ScrollHint />
      </ParallaxSection>

      {/* ── Section 2 — Rouge ── */}
      <ParallaxSection src="/photo-red.jpg" overlay="bg-black/45" objectPosition="top">
        <motion.div
          className="flex flex-col items-center gap-6 px-8 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <div className="w-8 h-px bg-white/40" />
          <p className="text-white text-3xl sm:text-5xl font-light leading-tight tracking-tight max-w-lg">
            Une ballade à travers les genres
          </p>
          <div className="w-8 h-px bg-white/40" />
        </motion.div>
      </ParallaxSection>

      {/* ── Section 3 — Vert ── */}
      <ParallaxSection src="/photo-green.jpg" overlay="bg-black/55">
        <motion.div
          className="flex flex-col items-center gap-10 px-6 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <Image src="/logo.png" alt="Ton Tony" width={100} height={65} className="invert opacity-80" />

          <div className="flex flex-col items-center gap-4">
            <p className="text-white/50 text-xs tracking-[0.3em] uppercase">Suivre l&apos;aventure</p>
            <div className="flex items-center gap-8">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-300 text-sm">
                <InstagramIcon />
                <span className="tracking-wide">@tontony_off</span>
              </a>
              <div className="w-px h-4 bg-white/15" />
              <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-300 text-sm">
                <TikTokIcon />
                <span className="tracking-wide">@_tontony</span>
              </a>
            </div>
          </div>

          <p className="text-white/20 text-xs tracking-widest uppercase">
            © {new Date().getFullYear()} Ton Tony — Tous droits réservés
          </p>
        </motion.div>
      </ParallaxSection>
    </>
  );
}
