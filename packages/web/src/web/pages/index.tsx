import { useEffect, useRef, useState, useCallback, useMemo, startTransition } from "react";

// ─── Data ─────────────────────────────────────────────────────────────────────

const SERVICES = [
  { name: "Adult & Kids Haircut\nw/ Neck Shave", price: "$25" },
  { name: "Senior (65 & Older)", price: "$23" },
  { name: "Haircut & Beard Trim", price: "$30" },
  { name: "Haircut & Shampoo", price: "$30" },
  { name: "Head Shave", price: "$30" },
  { name: "Beard Trim", price: "$10" },
  { name: "Shampoo", price: "$5" },
];

const HOURS = [
  { day: "Sunday", hours: "Closed" },
  { day: "Monday", hours: "Closed" },
  { day: "Tuesday", hours: "9AM – 6PM" },
  { day: "Wednesday", hours: "9AM – 6PM" },
  { day: "Thursday", hours: "9AM – 6PM" },
  { day: "Friday", hours: "9AM – 6PM" },
  { day: "Saturday", hours: "8AM – 3PM" },
];

// Slides matching the Figma design
const HERO_SLIDES = [
  {
    id: "chair",
    heading: ["We are", "waiting."],
    sub: "West Des Moines Barber Shop — family owned since 2016. Professional cuts, fades, and beard trims.",
    ctas: ["SCHEDULE", "ABOUT US"],
    img: "/chair_nobg.png",
    imgStyle: {
      width: "clamp(300px, 42vw, 520px)",
      bottom: "-20px",
      left: "50%",
      rotate: "-5deg",
      filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.45))",
    },
    bgImg: {
      src: "/chair_nobg.png",
      style: {
        width: "700px",
        right: "-200px",
        top: "-80px",
        rotate: "163.88deg",
        filter: "blur(80px)",
        opacity: 0.08,
      },
    },
  },
  {
    id: "razor",
    heading: ["Razor Blade", "Professional"],
    sub: "Classic straight razor shaves and precision beard trims with top-tier technique and care.",
    ctas: ["CONTACT", "LEARN MORE"],
    img: "/razor_trans.png",
    imgStyle: {
      width: "clamp(280px, 40vw, 560px)",
      bottom: "60px",
      left: "50%",
      rotate: "-22deg",
      filter: "drop-shadow(0 30px 50px rgba(0,0,0,0.4))",
    },
    bgImg: {
      src: "/razor_brown.png",
      style: {
        width: "900px",
        right: "-250px",
        top: "-100px",
        rotate: "17.88deg",
        filter: "blur(140px)",
        opacity: 0.12,
      },
    },
  },
  {
    id: "brush",
    heading: ["Premium", "Grooming."],
    sub: "Top-tier technique with premium products — American Crew, beard trims, and more. Walk-ins welcome.",
    ctas: ["SCHEDULE", "LEARN MORE"],
    img: "/brush_trans.png",
    imgStyle: {
      width: "clamp(200px, 28vw, 380px)",
      bottom: "20px",
      left: "50%",
      rotate: "-8deg",
      filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.35))",
    },
    bgImg: {
      src: "/brush.png",
      style: {
        width: "700px",
        right: "-200px",
        top: "-80px",
        rotate: "-42.8deg",
        filter: "blur(140px)",
        opacity: 0.12,
      },
    },
  },
];

// Nav thumbnail labels
const NAV_THUMBS = [
  { label: "CHAIR", slide: 0 },
  { label: "RAZOR", slide: 1 },
  { label: "BRUSH", slide: 2 },
];

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function useTilt() {
  const ref = useRef<HTMLDivElement>(null);
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(12px)`;
  }, []);
  const handleMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = `perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0px)`;
  }, []);
  return { ref, handleMouseMove, handleMouseLeave };
}

// ─── Hero (Figma-matched slider) ──────────────────────────────────────────────

function HeroSection({ onNav }: { onNav: (s: string) => void }) {
  const [slide, setSlide] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [animating, setAnimating] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Boot animation
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 80); return () => clearTimeout(t); }, []);

  // Auto-advance
  useEffect(() => {
    timerRef.current = setTimeout(() => goTo((slide + 1) % HERO_SLIDES.length), 5000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [slide]);

  const goTo = (idx: number) => {
    if (animating || idx === slide) return;
    setPrev(slide);
    setAnimating(true);
    setTimeout(() => { setSlide(idx); setPrev(null); setAnimating(false); }, 600);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  }, []);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Parallax on video based on mouse
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const x = mousePos.x * -30;
    const y = mousePos.y * -20;
    vid.style.transform = `scale(1.12) translate(${x}px, ${y}px)`;
  }, [mousePos]);

  const current = HERO_SLIDES[slide];

  return (
    <section
      id="hero"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative w-full overflow-hidden"
      style={{ height: "100dvh", minHeight: "600px", background: "#0d0905" }}
    >
      {/* ── CINEMATIC VIDEO BACKGROUND ── */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          ref={videoRef}
          src="/hero-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scale(1.12)",
            transition: "transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            willChange: "transform",
          }}
        />
        {/* Cinematic overlay — darkens video, keeps brand colors */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(135deg, rgba(13,9,5,0.75) 0%, rgba(30,15,8,0.55) 50%, rgba(13,9,5,0.7) 100%)",
          }}
        />
        {/* Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%)",
          }}
        />
      </div>

      {/* ── LEFT BROWN PANEL ── */}
      <div
        className="absolute left-0 top-0 bottom-0 z-20 flex flex-col justify-between py-8"
        style={{
          width: "clamp(180px, 29%, 446px)",
          background: "rgba(60,22,8,0.85)",
          backdropFilter: "blur(24px)",
          borderRight: "1px solid rgba(186,79,46,0.2)",
          boxShadow: "4px 0 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* Logo */}
        <div className="px-6 pt-2">
          <div
            style={{
              fontFamily: "'Alfa Slab One', serif",
              fontSize: "clamp(22px, 2.5vw, 42px)",
              color: "#FFFFFF",
              lineHeight: "1",
            }}
          >
            WDM
          </div>
          <div
            style={{
              fontFamily: "'Alfa Slab One', serif",
              fontSize: "clamp(22px, 2.5vw, 42px)",
              color: "rgba(238,238,238,0.55)",
              lineHeight: "1",
            }}
          >
            BARBER
          </div>
        </div>

        {/* Nav thumbs — centered */}
        <div className="flex flex-col items-center gap-5 px-5">
          {NAV_THUMBS.map((t) => (
            <NavThumb
              key={t.label}
              label={t.label}
              slide={t.slide}
              active={slide === t.slide}
              onClick={() => goTo(t.slide)}
            />
          ))}
        </div>

        {/* Bottom decoration */}
        <div className="px-6 pb-2">
          <div className="h-px w-full" style={{ background: "rgba(255,255,255,0.12)" }} />
          <p className="mt-3 text-white/30 text-xs" style={{ fontFamily: "Montserrat" }}>
            920 Grand Ave
            <br />West Des Moines
          </p>
        </div>
      </div>

      {/* ── RIGHT CONTENT AREA ── */}
      <div
        className="absolute top-0 bottom-0 right-0 overflow-hidden"
        style={{ left: "clamp(180px, 29%, 446px)", display: "flex", flexDirection: "row" }}
      >
        {/* Warm cinematic edge glow from left panel */}
        <div
          className="absolute pointer-events-none"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "40%",
            height: "100%",
            background: "linear-gradient(90deg, rgba(109,51,32,0.25) 0%, transparent 100%)",
            zIndex: 1,
          }}
        />

        {/* ── TEXT COLUMN (left ~50%) ── */}
        <div
          className="relative flex flex-col justify-center z-10"
          style={{
            width: "50%",
            minWidth: "240px",
            paddingLeft: "clamp(28px, 4vw, 72px)",
            paddingRight: "16px",
          }}
        >
          {/* Heading */}
          <div>
            {current.heading.map((line, i) => (
              <h1
                key={`${slide}-${i}`}
                style={{
                  fontFamily: "'Alfa Slab One', serif",
                  fontSize: "clamp(36px, 6vw, 110px)",
                  color: i === 0 ? "#EEEEEE" : "#BA4F2E",
                  lineHeight: "1.05",
                  opacity: loaded ? 1 : 0,
                  transform: loaded ? "translateY(0)" : "translateY(30px)",
                  transition: `opacity 0.6s ease ${i * 0.08 + 0.1}s, transform 0.6s ease ${i * 0.08 + 0.1}s`,
                  whiteSpace: "nowrap",
                  textShadow: "0 4px 24px rgba(0,0,0,0.6)",
                }}
              >
                {line}
              </h1>
            ))}
          </div>

          {/* Body */}
          <p
            style={{
              fontFamily: "Montserrat",
              fontSize: "clamp(12px, 1.2vw, 16px)",
              lineHeight: "1.75",
              color: "rgba(238,238,238,0.7)",
              maxWidth: "360px",
              marginTop: "clamp(14px, 2vw, 30px)",
              marginBottom: "clamp(18px, 2.5vw, 40px)",
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.6s ease 0.35s, transform 0.6s ease 0.35s",
              textShadow: "0 2px 10px rgba(0,0,0,0.5)",
            }}
          >
            {current.sub}
          </p>

          {/* CTA buttons */}
          <div
            className="flex flex-wrap gap-3"
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.6s ease 0.45s, transform 0.6s ease 0.45s",
            }}
          >
            <a
              href="https://wdmbarbershop7957.setmore.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-xl"
              style={{
                background: "#BA4F2E",
                color: "#fff",
                fontFamily: "Montserrat",
                fontWeight: 700,
                fontSize: "clamp(11px, 1vw, 16px)",
                padding: "10px 22px",
                textDecoration: "none",
                boxShadow: "0 6px 28px rgba(186,79,46,0.5)",
              }}
            >
              <CalendarIcon />
              {current.ctas[0]}
            </a>
            <button
              onClick={() => onNav(slide === 0 ? "about" : "cuts")}
              className="rounded-full transition-all duration-300 hover:scale-105"
              style={{
                border: "1px solid rgba(238,238,238,0.35)",
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(8px)",
                color: "rgba(238,238,238,0.85)",
                fontFamily: "Montserrat",
                fontWeight: 700,
                fontSize: "clamp(11px, 1vw, 16px)",
                padding: "10px 22px",
                cursor: "pointer",
              }}
            >
              {current.ctas[1]}
            </button>
          </div>
        </div>

        {/* ── IMAGE COLUMN (right ~50%) ── */}
        <div
          className="relative flex items-end justify-center z-20 overflow-visible pointer-events-none"
          style={{ width: "50%", paddingBottom: "0px" }}
        >
          <div
            style={{
              position: "absolute",
              bottom: current.imgStyle.bottom,
              left: "50%",
              transform: `
                translateX(-50%)
                rotate(${current.imgStyle.rotate})
                translateX(${mousePos.x * 20}px)
                translateY(${mousePos.y * 12}px)
              `,
              width: current.imgStyle.width,
              transition: animating
                ? "opacity 0.5s ease, transform 0s"
                : "transform 0.35s ease",
              opacity: animating ? 0 : loaded ? 1 : 0,
            }}
          >
            <img
              src={current.img}
              alt={current.id}
              style={{
                width: "100%",
                height: "auto",
                filter: current.imgStyle.filter,
                mixBlendMode: (current.imgStyle as any).mixBlendMode || "normal",
              }}
            />
          </div>
        </div>

        {/* Slide dots */}
        <div
          className="absolute bottom-8 right-8 flex gap-2 z-30"
          style={{ opacity: loaded ? 1 : 0, transition: "opacity 0.6s ease 0.7s" }}
        >
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              style={{
                width: i === slide ? "28px" : "8px",
                height: "8px",
                borderRadius: "4px",
                background: i === slide ? "#BA4F2E" : "rgba(238,238,238,0.3)",
                border: "none",
                cursor: "pointer",
                transition: "all 0.3s ease",
                boxShadow: i === slide ? "0 2px 12px rgba(186,79,46,0.6)" : "none",
              }}
            />
          ))}
        </div>

        {/* Slide counter */}
        <div
          className="absolute top-8 right-8 z-30"
          style={{ opacity: loaded ? 0.6 : 0, transition: "opacity 0.6s ease 0.8s" }}
        >
          <span style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "14px", color: "#BA4F2E" }}>
            0{slide + 1}
          </span>
          <span style={{ fontFamily: "Montserrat", fontSize: "11px", color: "rgba(238,238,238,0.4)" }}>
            {" "}/ 0{HERO_SLIDES.length}
          </span>
        </div>
      </div>
    </section>
  );
}

// ─── Nav Thumbnail ─────────────────────────────────────────────────────────────

function NavThumb({ label, slide, active, onClick }: {
  label: string; slide: number; active: boolean; onClick: () => void;
}) {
  const imgs = ["/chair_nobg.png", "/razor_brown.png", "/brush_trans.png"];
  return (
    <button
      onClick={onClick}
      style={{
        width: "clamp(60px, 8vw, 100px)",
        height: "clamp(60px, 8vw, 100px)",
        borderRadius: "20px",
        border: "none",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        background: active
          ? "linear-gradient(160deg, rgba(186,79,46,0.95), rgba(109,51,32,0.95))"
          : "linear-gradient(160deg, rgba(30,30,30,0.85), rgba(30,30,30,0.5))",
        boxShadow: active
          ? "0 8px 28px rgba(0,0,0,0.4), 0 0 0 2px rgba(255,255,255,0.15)"
          : "0 4px 12px rgba(0,0,0,0.3)",
        transform: active ? "scale(1.08)" : "scale(1)",
        transition: "all 0.3s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      <img
        src={imgs[slide]}
        alt={label}
        style={{
          position: "absolute",
          width: "80%",
          height: "80%",
          objectFit: "contain",
          opacity: active ? 0.75 : 0.5,
          bottom: "14%",
          left: "50%",
          transform: "translateX(-50%)",
        }}
      />
      <span
        style={{
          fontFamily: "'Alfa Slab One', serif",
          fontSize: "9px",
          color: active ? "#fff" : "rgba(255,255,255,0.6)",
          letterSpacing: "0.08em",
          position: "relative",
          zIndex: 1,
        }}
      >
        {label}
      </span>
      {active && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "3px",
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)",
            animation: "shimmer 2s linear infinite",
            backgroundSize: "200% auto",
          }}
        />
      )}
    </button>
  );
}

// ─── About Section ────────────────────────────────────────────────────────────

function AboutSection() {
  const { ref, inView } = useInView();
  const { ref: cardRef, handleMouseMove, handleMouseLeave } = useTilt();

  return (
    <section id="about" className="relative py-32 overflow-hidden" style={{ background: "#1E1E1E" }}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 70% 70% at 20% 50%, rgba(109,51,32,0.15) 0%, transparent 70%)" }}
      />

      <div ref={ref} className="relative z-10 max-w-6xl mx-auto px-6 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — 3D tilt card with chair */}
          <div
            className={`relative transition-all duration-700 ${inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"}`}
            style={{ perspective: "1000px" }}
          >
            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative rounded-3xl overflow-hidden"
              style={{
                height: "520px",
                background: "linear-gradient(135deg, #6D3320 0%, #4a2015 100%)",
                boxShadow: "30px 30px 80px rgba(0,0,0,0.55)",
                transformStyle: "preserve-3d",
                transition: "transform 0.15s ease",
              }}
            >
              {/* Chair image fills card */}
              <img
                src="/chair_nobg.png"
                alt="Barber chair"
                style={{
                  position: "absolute",
                  bottom: "-20px",
                  right: "-40px",
                  height: "105%",
                  width: "auto",
                  objectFit: "contain",
                  filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.5))",
                  opacity: 0.9,
                }}
              />
              {/* Overlay gradient */}
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(135deg, rgba(109,51,32,0.8) 0%, rgba(109,51,32,0.2) 60%, transparent 100%)" }}
              />
              <div className="absolute inset-0 flex flex-col justify-between p-10">
                <div>
                  <div style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "80px", color: "rgba(255,255,255,0.07)", lineHeight: "1" }}>
                    2016
                  </div>
                  <h3 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "36px", color: "#EEEEEE", lineHeight: "1.2", marginTop: "-10px" }}>
                    Family Owned
                    <br />&amp; Operated
                  </h3>
                </div>
                <p style={{ fontFamily: "Montserrat", fontSize: "14px", color: "rgba(238,238,238,0.7)", lineHeight: "1.7" }}>
                  Serving West Des Moines with dedication to clean cuts, classic style, and a welcoming atmosphere.
                </p>
              </div>
              {/* Grid overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
                  backgroundSize: "40px 40px",
                }}
              />
            </div>

            {/* Floating stat chips */}
            <div
              className="absolute -right-5 top-10 rounded-2xl px-5 py-3"
              style={{ background: "#EEEEEE", boxShadow: "0 10px 30px rgba(0,0,0,0.3)", transform: "rotateY(-8deg)" }}
            >
              <p style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "22px", color: "#6D3320" }}>9+</p>
              <p style={{ fontFamily: "Montserrat", fontSize: "11px", color: "#6C747E", fontWeight: 700 }}>Years Open</p>
            </div>
            <div
              className="absolute -left-5 bottom-10 rounded-2xl px-5 py-3"
              style={{ background: "#EEEEEE", boxShadow: "0 10px 30px rgba(0,0,0,0.3)", transform: "rotateY(8deg)" }}
            >
              <p style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "22px", color: "#6D3320" }}>Top-Tier</p>
              <p style={{ fontFamily: "Montserrat", fontSize: "11px", color: "#6C747E", fontWeight: 700 }}>Products</p>
            </div>
          </div>

          {/* Right — copy */}
          <div className={`transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-12" style={{ background: "#BA4F2E" }} />
              <span style={{ fontFamily: "Montserrat", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>About Us</span>
            </div>
            <h2 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "clamp(36px, 5vw, 64px)", color: "#EEEEEE", lineHeight: "1.1", marginBottom: "28px" }}>
              More Than<br /><span style={{ color: "#BA4F2E" }}>Just a Haircut</span>
            </h2>
            <p style={{ fontFamily: "Montserrat", fontSize: "15px", color: "rgba(238,238,238,0.65)", lineHeight: "1.85", marginBottom: "16px" }}>
              The West Des Moines Barber Shop is a family owned and operated small business that opened in 2016 and is located at 920 Grand Ave in West Des Moines, Iowa.
            </p>
            <p style={{ fontFamily: "Montserrat", fontSize: "15px", color: "rgba(238,238,238,0.65)", lineHeight: "1.85", marginBottom: "36px" }}>
              We specialize in mens haircuts, high and tight, flattops, fades, tapers and kids haircuts. Proudly using top-tier products from <strong style={{ color: "#BA4F2E" }}>American Crew</strong>, available in our shop daily.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {["Classic Haircuts", "Fades & Tapers", "Beard Trims", "Kids Cuts", "Head Shaves", "American Crew"].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#BA4F2E", flexShrink: 0 }} />
                  <span style={{ fontFamily: "Montserrat", fontSize: "13px", color: "rgba(238,238,238,0.55)" }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Services ─────────────────────────────────────────────────────────────────

function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const { ref: tiltRef, handleMouseMove, handleMouseLeave } = useTilt();
  const { ref: viewRef, inView } = useInView();

  return (
    <div
      ref={viewRef}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${index * 75}ms, transform 0.6s ease ${index * 75}ms`,
      }}
    >
      <div
        ref={tiltRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative rounded-3xl p-6 cursor-default group"
        style={{
          background: "linear-gradient(145deg, #ffffff, #e2e2e2)",
          boxShadow: "6px 6px 16px rgba(0,0,0,0.1), -4px -4px 12px rgba(255,255,255,0.85)",
          transformStyle: "preserve-3d",
          transition: "transform 0.15s ease, box-shadow 0.3s ease",
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <p style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: "14px", lineHeight: "1.4", color: "#1E1E1E", whiteSpace: "pre-line" }}>
            {service.name}
          </p>
          <div style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "26px", color: "#6D3320", flexShrink: 0 }}>
            {service.price}
          </div>
        </div>
        <div
          className="absolute bottom-0 left-6 right-6 h-0.5 rounded-full opacity-0 group-hover:opacity-100"
          style={{ background: "linear-gradient(90deg, #6D3320, #BA4F2E)", transition: "opacity 0.3s ease" }}
        />
      </div>
    </div>
  );
}

function ServicesSection() {
  const { ref, inView } = useInView();

  return (
    <section id="cuts" className="relative py-32 overflow-hidden" style={{ background: "#EEEEEE" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 50% 60% at 80% 50%, rgba(109,51,32,0.05) 0%, transparent 70%)" }} />

      {/* Floating razor decoration */}
      <div
        className="absolute pointer-events-none float-anim"
        style={{ right: "-80px", top: "10%", width: "380px", opacity: 0.06, transform: "rotate(-19.74deg)" }}
      >
        <img src="/razor_brown.png" alt="" style={{ width: "100%", filter: "blur(2px)" }} />
      </div>

      <div ref={ref} className="relative z-10 max-w-6xl mx-auto px-6 md:px-16 lg:px-24">
        <div className="flex flex-col lg:flex-row gap-16 items-start">
          <div className="lg:w-72 shrink-0">
            <div className={`lg:sticky top-32 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
              <div className="flex items-center gap-3 mb-6">
                <div style={{ height: "1px", width: "48px", background: "#6D3320" }} />
                <span style={{ fontFamily: "Montserrat", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#6D3320", textTransform: "uppercase" }}>Pricing</span>
              </div>
              <h2 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "clamp(40px, 5vw, 70px)", color: "#1E1E1E", lineHeight: "1.05", marginBottom: "24px" }}>
                Our<br /><span style={{ color: "#6D3320" }}>Services</span>
              </h2>
              <p style={{ fontFamily: "Montserrat", fontSize: "14px", color: "#6C747E", lineHeight: "1.8", marginBottom: "28px" }}>
                Every cut includes a professional neck shave and clean finish. Walk-ins welcome.
              </p>
              <a
                href="https://wdmbarbershop7957.setmore.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full transition-all duration-300 hover:scale-105"
                style={{
                  background: "#6D3320",
                  color: "#fff",
                  fontFamily: "Montserrat",
                  fontWeight: 700,
                  fontSize: "14px",
                  padding: "10px 22px",
                  textDecoration: "none",
                  boxShadow: "0 4px 20px rgba(109,51,32,0.3)",
                }}
              >
                <CalendarIcon /> BOOK NOW
              </a>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SERVICES.map((s, i) => <ServiceCard key={s.name} service={s} index={i} />)}
            <div
              className={`sm:col-span-2 rounded-3xl p-6 transition-all duration-700`}
              style={{
                background: "linear-gradient(135deg, #6D3320, #BA4F2E)",
                boxShadow: "0 20px 60px rgba(109,51,32,0.3)",
                opacity: inView ? 1 : 0,
                transform: inView ? "translateY(0)" : "translateY(24px)",
                transition: `opacity 0.6s ease ${SERVICES.length * 75}ms, transform 0.6s ease ${SERVICES.length * 75}ms`,
              }}
            >
              <div className="flex items-center gap-6">
                <div style={{ width: "60px", height: "60px", flexShrink: 0 }}>
                  <img src="/brush.png" alt="brush" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(1.2)" }} />
                </div>
                <div>
                  <p style={{ fontFamily: "Montserrat", fontSize: "12px", color: "rgba(255,255,255,0.7)", marginBottom: "4px" }}>Shop Products</p>
                  <h3 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "24px", color: "#EEEEEE" }}>American Crew — In Store Daily</h3>
                  <p style={{ fontFamily: "Montserrat", fontSize: "13px", color: "rgba(255,255,255,0.65)", marginTop: "6px" }}>Hand selected grooming products available every day.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Hours ────────────────────────────────────────────────────────────────────

function HoursSection() {
  const { ref, inView } = useInView();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  return (
    <section id="hours" className="relative py-32 overflow-hidden" style={{ background: "#1E1E1E" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 50%, rgba(109,51,32,0.12) 0%, transparent 70%)" }} />

      {/* Floating chair decoration */}
      <div className="absolute pointer-events-none float-anim2" style={{ left: "-100px", bottom: "-50px", width: "400px", opacity: 0.04 }}>
        <img src="/chair_nobg.png" alt="" style={{ width: "100%", filter: "blur(3px) grayscale(1)", opacity: 0.15 }} />
      </div>

      <div ref={ref} className="relative z-10 max-w-5xl mx-auto px-6 md:px-16">
        <div className={`text-center mb-16 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div style={{ height: "1px", width: "48px", background: "#BA4F2E" }} />
            <span style={{ fontFamily: "Montserrat", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>Schedule</span>
            <div style={{ height: "1px", width: "48px", background: "#BA4F2E" }} />
          </div>
          <h2 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "clamp(40px, 6vw, 80px)", color: "#EEEEEE", lineHeight: "1.1" }}>
            Hours of<br /><span style={{ color: "#BA4F2E" }}>Operation</span>
          </h2>
        </div>

        <div
          className={`rounded-3xl overflow-hidden transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          style={{
            background: "linear-gradient(145deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))",
            border: "1px solid rgba(255,255,255,0.06)",
            boxShadow: "0 40px 80px rgba(0,0,0,0.4)",
          }}
        >
          {HOURS.map((h, i) => {
            const isToday = h.day === today;
            const isClosed = h.hours === "Closed";
            return (
              <div
                key={h.day}
                className="flex justify-between items-center px-8 py-5"
                style={{
                  borderBottom: i < HOURS.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                  background: isToday ? "rgba(109,51,32,0.18)" : "transparent",
                  borderLeft: `3px solid ${isToday ? "#BA4F2E" : "transparent"}`,
                }}
              >
                <div className="flex items-center gap-4">
                  {isToday && (
                    <span style={{ fontFamily: "Montserrat", fontSize: "10px", fontWeight: 700, background: "#BA4F2E", color: "#fff", padding: "2px 8px", borderRadius: "20px" }}>
                      TODAY
                    </span>
                  )}
                  <span style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "17px", color: isToday ? "#EEEEEE" : "rgba(238,238,238,0.45)" }}>
                    {h.day.toUpperCase()}
                  </span>
                </div>
                <span style={{ fontFamily: "Montserrat", fontSize: "15px", fontWeight: 700, color: isClosed ? "rgba(238,238,238,0.25)" : isToday ? "#BA4F2E" : "rgba(238,238,238,0.65)" }}>
                  {h.hours}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Contact ──────────────────────────────────────────────────────────────────

function ContactSection() {
  const { ref, inView } = useInView();

  return (
    <section id="contact" className="relative py-32 overflow-hidden" style={{ background: "#EEEEEE" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 60% at 30% 50%, rgba(109,51,32,0.05) 0%, transparent 70%)" }} />

      {/* Floating brush decoration */}
      <div className="absolute pointer-events-none float-anim" style={{ right: "-50px", bottom: "-60px", width: "300px", opacity: 0.06, transform: "rotate(15deg)" }}>
        <img src="/brush.png" alt="" style={{ width: "100%", filter: "blur(4px)" }} />
      </div>

      <div ref={ref} className="relative z-10 max-w-6xl mx-auto px-6 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className={`transition-all duration-700 ${inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"}`}>
            <div className="flex items-center gap-3 mb-6">
              <div style={{ height: "1px", width: "48px", background: "#6D3320" }} />
              <span style={{ fontFamily: "Montserrat", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#6D3320", textTransform: "uppercase" }}>Find Us</span>
            </div>
            <h2 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "clamp(40px, 5vw, 64px)", color: "#1E1E1E", lineHeight: "1.1", marginBottom: "36px" }}>
              Come<br /><span style={{ color: "#6D3320" }}>Visit Us</span>
            </h2>

            <div className="flex flex-col gap-6 mb-10">
              <ContactItem icon={<LocIcon />} label="Address" value="920 Grand Ave" sub="West Des Moines, Iowa" href="https://maps.google.com/?q=920+Grand+Ave+West+Des+Moines+Iowa" />
              <ContactItem icon={<PhIcon />} label="Phone" value="(515) 953-9497" href="tel:5159539497" />
              <ContactItem icon={<ClkIcon />} label="Hours" value="Tue–Fri: 9AM–6PM" sub="Saturday: 8AM–3PM" />
            </div>

            <a
              href="https://wdmbarbershop7957.setmore.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full transition-all duration-300 hover:scale-105"
              style={{ background: "#6D3320", color: "#fff", fontFamily: "Montserrat", fontWeight: 700, fontSize: "15px", padding: "12px 28px", textDecoration: "none", boxShadow: "0 6px 24px rgba(109,51,32,0.35)" }}
            >
              <CalendarIcon /> BOOK APPOINTMENT
            </a>
          </div>

          {/* Map card */}
          <div
            className={`transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"}`}
            style={{ perspective: "1000px" }}
          >
            <div
              className="rounded-3xl overflow-hidden relative"
              style={{
                height: "420px",
                transform: "rotateY(-5deg) rotateX(3deg)",
                boxShadow: "30px 30px 80px rgba(0,0,0,0.2), -5px -5px 20px rgba(255,255,255,0.6)",
              }}
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2966.5!2d-93.7498!3d41.5665!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87ee982b0c4f5a1d%3A0x6789abcdef!2s920+Grand+Ave%2C+West+Des+Moines%2C+IA+50265!5e0!3m2!1sen!2sus!4v1"
                width="100%"
                height="100%"
                style={{ border: 0, filter: "grayscale(20%) contrast(1.05)" }}
                allowFullScreen
                loading="lazy"
                title="WDM Barbershop"
              />
              <div
                className="absolute top-4 left-4 right-4 rounded-2xl px-4 py-3 flex items-center gap-3"
                style={{ background: "rgba(30,30,30,0.88)", backdropFilter: "blur(12px)" }}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#6D3320" }}>
                  <LocIcon small />
                </div>
                <div>
                  <p style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: "13px", color: "#fff" }}>WDM Barbershop</p>
                  <p style={{ fontFamily: "Montserrat", fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>920 Grand Ave, West Des Moines</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer style={{ background: "#1E1E1E", borderTop: "1px solid rgba(255,255,255,0.05)", padding: "40px 48px" }}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h3 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "26px", color: "#EEEEEE" }}>
            WDM <span style={{ color: "#BA4F2E" }}>BARBER</span>
          </h3>
          <p style={{ fontFamily: "Montserrat", fontSize: "12px", color: "rgba(255,255,255,0.35)", marginTop: "4px" }}>West Des Moines, Iowa</p>
        </div>
        <p style={{ fontFamily: "Montserrat", fontSize: "12px", color: "rgba(255,255,255,0.25)" }}>
          © 2024 West Des Moines Barber Shop. All Rights Reserved.
        </p>
        <a href="tel:5159539497" style={{ fontFamily: "Montserrat", fontSize: "13px", color: "rgba(255,255,255,0.35)", textDecoration: "none" }}>
          (515) 953-9497
        </a>
      </div>
    </footer>
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar({ onNav }: { onNav: (s: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  if (!scrolled) return null;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: "rgba(30,30,30,0.94)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        boxShadow: "0 2px 40px rgba(0,0,0,0.3)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-16 py-4 flex items-center justify-between">
        <button onClick={() => onNav("hero")} style={{ border: "none", background: "none", cursor: "pointer" }}>
          <div style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "20px", color: "#fff", lineHeight: "1" }}>WDM</div>
          <div style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "20px", color: "#BA4F2E", lineHeight: "1" }}>BARBER</div>
        </button>

        <div className="hidden md:flex items-center gap-8">
          {[["cuts", "CUTS"], ["gallery", "GALLERY"], ["about", "ABOUT US"]].map(([id, label]) => (
            <button key={id} onClick={() => onNav(id)} style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "14px", color: "rgba(238,238,238,0.55)", border: "none", background: "none", cursor: "pointer", transition: "color 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#BA4F2E")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(238,238,238,0.55)")}
            >{label}</button>
          ))}
        </div>

        <a
          href="https://wdmbarbershop7957.setmore.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:flex items-center gap-2 rounded-full"
          style={{ background: "#6D3320", color: "#fff", fontFamily: "Montserrat", fontWeight: 700, fontSize: "13px", padding: "9px 20px", textDecoration: "none", boxShadow: "0 4px 16px rgba(109,51,32,0.4)" }}
        >
          <CalendarIcon /> SCHEDULE
        </a>

        <button className="md:hidden" onClick={() => setOpen(!open)} style={{ border: "none", background: "none", cursor: "pointer", color: "#fff" }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            {open
              ? <path d="M17 5L5 17M5 5L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              : <><path d="M3 6H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M3 11H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M3 16H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>
            }
          </svg>
        </button>
      </div>
      {open && (
        <div className="md:hidden px-6 pb-5 flex flex-col gap-4">
          {[["cuts", "CUTS"], ["gallery", "GALLERY"], ["about", "ABOUT US"], ["hours", "HOURS"], ["contact", "CONTACT"]].map(([id, label]) => (
            <button key={id} onClick={() => { onNav(id); setOpen(false); }} style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "18px", color: "rgba(238,238,238,0.7)", border: "none", background: "none", cursor: "pointer", textAlign: "left" }}>{label}</button>
          ))}
        </div>
      )}
    </nav>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function ContactItem({ icon, label, value, sub, href }: { icon: React.ReactNode; label: string; value: string; sub?: string; href?: string }) {
  const inner = (
    <div className="flex items-start gap-4">
      <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "linear-gradient(135deg, #6D3320, #BA4F2E)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 14px rgba(109,51,32,0.3)" }}>{icon}</div>
      <div>
        <p style={{ fontFamily: "Montserrat", fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#6C747E", marginBottom: "4px" }}>{label}</p>
        <p style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: "16px", color: "#1E1E1E" }}>{value}</p>
        {sub && <p style={{ fontFamily: "Montserrat", fontSize: "13px", color: "#6C747E" }}>{sub}</p>}
      </div>
    </div>
  );
  return href
    ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" style={{ textDecoration: "none" }}>{inner}</a>
    : <div>{inner}</div>;
}

function CalendarIcon() {
  return (
    <svg width="16" height="17" viewBox="0 0 16 17" fill="none">
      <rect x="1" y="3" width="14" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 7H15" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 1.5V4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M11 1.5V4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function LocIcon({ small }: { small?: boolean }) {
  return (
    <svg width={small ? 14 : 18} height={small ? 14 : 18} viewBox="0 0 18 22" fill="none">
      <path d="M9 1C6.24 1 4 3.24 4 6C4 10.25 9 19 9 19C9 19 14 10.25 14 6C14 3.24 11.76 1 9 1Z" stroke="white" strokeWidth="1.5" />
      <circle cx="9" cy="6" r="2" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}
function PhIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M3 1H7L9 5.5L7 7C7.95 8.96 9.04 10.05 11 11L12.5 9L17 11V15C17 16.1 16.1 17 15 17C7.28 17 1 10.72 1 3C1 1.9 1.9 1 3 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
function ClkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="7.5" stroke="white" strokeWidth="1.5" />
      <path d="M9 4.5V9L12 12" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ─── Card Deck Spread (ported from Framer) ────────────────────────────────────

const GALLERY_CARDS = [
  { src: "/gallery-1.png", alt: "Classic Barbershop Interior", title: "The Shop" },
  { src: "/gallery-2.png", alt: "Precision Fade Haircut", title: "Fade Masters" },
  { src: "/gallery-3.png", alt: "Barber Tools Flat Lay", title: "The Tools" },
  { src: "/gallery-4.png", alt: "Vintage Mirror Reflection", title: "Old School" },
  { src: "/gallery-5.png", alt: "Clean Beard Trim", title: "Sharp Lines" },
  { src: "/gallery-6.png", alt: "Hot Towel Shave", title: "The Ritual" },
  { src: "/gallery-7.png", alt: "Barbershop Storefront", title: "Our Home" },
];

function CardDeckSpread({
  cards = GALLERY_CARDS,
  cardWidth = 220,
  cardHeight = 310,
  overlap = 76,
  cardRadius = 18,
  shadowIntensity = 0.28,
  blurIntensity = 2.5,
  hoverBorderColor = "#BA4F2E",
}: {
  cards?: typeof GALLERY_CARDS;
  cardWidth?: number;
  cardHeight?: number;
  overlap?: number;
  cardRadius?: number;
  shadowIntensity?: number;
  blurIntensity?: number;
  hoverBorderColor?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll trigger
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          startTransition(() => setEntered(false));
          const timeouts: ReturnType<typeof setTimeout>[] = [];
          for (let i = 0; i < cards.length; i++) {
            timeouts.push(setTimeout(() => {
              if (i === cards.length - 1) setEntered(true);
            }, i * 90));
          }
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cards.length]);

  const totalWidth = cardWidth + (cards.length - 1) * overlap;
  const initialStackLeft = (totalWidth - cardWidth) / 2;

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "visible",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "relative",
          width: totalWidth,
          height: cardHeight + 48,
          overflow: "visible",
        }}
      >
        {cards.map((card, i) => {
          const isHovered = hovered === i;
          const z = cards.length - i + (isHovered ? 100 : 0);
          const left = entered ? i * overlap : initialStackLeft;
          const blur = hovered !== null && !isHovered ? blurIntensity : 0;
          const top = entered ? 0 : i * 2;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: left + (entered ? 0 : i * 2),
                top,
                width: cardWidth,
                height: cardHeight,
                borderRadius: cardRadius,
                boxShadow: `0 8px 32px rgba(0,0,0,${shadowIntensity}), 0 2px 8px rgba(0,0,0,0.12)`,
                background: "#1a0f08",
                cursor: "pointer",
                zIndex: z,
                willChange: "transform, opacity, left",
                transition: `left 0.7s cubic-bezier(0.25,0.8,0.25,1) ${i * 0.09}s, top 0.7s cubic-bezier(0.25,0.8,0.25,1) ${i * 0.09}s, transform 0.3s cubic-bezier(0.25,0.8,0.25,1), filter 0.3s ease`,
                filter: blur ? `blur(${blur}px)` : "none",
                transform: isHovered ? "scale(1.08) translateY(-16px)" : "scale(1) translateY(0)",
                outline: isHovered ? `2.5px solid ${hoverBorderColor}` : "none",
                overflow: "hidden",
                userSelect: "none",
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <img
                src={card.src}
                alt={card.alt}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  borderRadius: cardRadius,
                  userSelect: "none",
                  display: "block",
                }}
                draggable={false}
              />
              {/* Title overlay on hover */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: "linear-gradient(transparent, rgba(13,9,5,0.88))",
                  color: "#EEEEEE",
                  padding: "32px 14px 12px",
                  borderBottomLeftRadius: cardRadius,
                  borderBottomRightRadius: cardRadius,
                  textAlign: "center",
                  pointerEvents: "none",
                  opacity: isHovered ? 1 : 0,
                  transition: "opacity 0.35s ease",
                  fontFamily: "'Alfa Slab One', serif",
                  fontSize: "14px",
                  letterSpacing: "0.05em",
                }}
              >
                {card.title}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Gallery Section ──────────────────────────────────────────────────────────

function GallerySection() {
  const { ref, inView } = useInView();

  return (
    <section id="gallery" className="relative py-28" style={{ background: "#111008", overflow: "hidden" }}>
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(109,51,32,0.18) 0%, transparent 70%)",
        }}
      />

      <div ref={ref} className="relative z-10 max-w-7xl mx-auto px-6 md:px-16">
        {/* Header */}
        <div className={`text-center mb-16 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="flex items-center justify-center gap-4 mb-5">
            <div style={{ height: "1px", width: "48px", background: "#BA4F2E" }} />
            <span style={{ fontFamily: "Montserrat", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "rgba(255,255,255,0.35)", textTransform: "uppercase" }}>
              Our Work
            </span>
            <div style={{ height: "1px", width: "48px", background: "#BA4F2E" }} />
          </div>
          <h2 style={{ fontFamily: "'Alfa Slab One', serif", fontSize: "clamp(38px, 5.5vw, 80px)", color: "#EEEEEE", lineHeight: "1.05" }}>
            The <span style={{ color: "#BA4F2E" }}>Gallery</span>
          </h2>
          <p style={{ fontFamily: "Montserrat", fontSize: "15px", color: "rgba(238,238,238,0.45)", marginTop: "14px" }}>
            Hover the cards to explore
          </p>
        </div>

        {/* Card Deck — full bleed, overflow visible */}
        <div
          className={`transition-all duration-1000 delay-300 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
          style={{ overflow: "visible", paddingBottom: "60px", marginLeft: "-24px", marginRight: "-24px" }}
        >
          <CardDeckSpread />
        </div>
      </div>
    </section>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function IndexPage() {
  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div style={{ background: "#EEEEEE" }}>
      <Navbar onNav={scrollTo} />
      <HeroSection onNav={scrollTo} />
      <AboutSection />
      <ServicesSection />
      <GallerySection />
      <HoursSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
