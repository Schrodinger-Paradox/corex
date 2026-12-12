import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SLIDES = [
  {
    img:     '/campus.png',
    heading: 'Welcome To',
    title:   'SDNB Vaishnav College',
    italic:  true,
    sub:     'Where Excellence Meets Opportunity',
  },
  {
    img:     '/campus2.png',
    heading: 'Manage Campus',
    title:   'Operations Seamlessly',
    italic:  false,
    sub:     'Attendance, gate passes, events and complaints — all in one platform.',
  },
  {
    img:     '/campus.png',
    heading: 'Built for Every',
    title:   'Role on Campus',
    italic:  true,
    sub:     'Students, faculty, HODs, security and wardens — everyone has their own view.',
  },
];

export default function WelcomePage() {
  const navigate          = useNavigate();
  const [slide, setSlide] = useState(0);
  const [fade,  setFade]  = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setSlide(s => (s + 1) % SLIDES.length);
        setFade(true);
      }, 500);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[slide]!;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gray-900">

      {/* ── Background image with crossfade ───────────────────────────── */}
      {SLIDES.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{
            backgroundImage: `url('${s.img}')`,
            opacity: i === slide ? 1 : 0,
          }}
        />
      ))}

      {/* Dark gradient overlay — stronger at bottom-left like the reference */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

      {/* ── Top navigation bar ────────────────────────────────────────── */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-10 py-5">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur border border-white/30
            flex items-center justify-center text-white font-bold text-xs select-none">
            CX
          </div>
          <span className="text-white font-semibold text-sm tracking-wide">COREX</span>
        </div>

        {/* Nav links — desktop */}
        <nav className="hidden md:flex items-center gap-1">
          {['About', 'Departments', 'Facilities', 'Contact'].map(item => (
            <button
              key={item}
              className="text-white/80 hover:text-white text-sm px-4 py-2 rounded-full
                hover:bg-white/10 transition-colors"
            >
              {item}
            </button>
          ))}
        </nav>

        {/* Sign in button */}
        <button
          onClick={() => navigate('/login')}
          className="text-sm font-semibold text-gray-900 bg-white hover:bg-gray-100
            rounded-full px-5 py-2 transition-all shadow-lg"
          style={{ minHeight: '40px' }}
        >
          Sign in →
        </button>
      </header>

      {/* ── Main content ──────────────────────────────────────────────── */}
      <main className="relative z-20 flex flex-col justify-end min-h-screen pb-16 px-6 md:px-12 lg:px-16">
        <div className={`max-w-2xl transition-all duration-500 ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>

          {/* Small label */}
          <p className="text-white/60 text-sm font-medium tracking-widest uppercase mb-3">
            SDNB Vaishnav College for Women · Chromepet, Chennai
          </p>

          {/* Main heading */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-2">
            {current.heading}
          </h1>

          {/* Italic title line — like "Northfield College" in the reference */}
          <h2 className={`text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5
            ${current.italic ? 'italic' : ''}`}>
            {current.title}
          </h2>

          {/* Subtitle */}
          <p className="text-white/70 text-lg md:text-xl max-w-md leading-relaxed mb-8">
            {current.sub}
          </p>

          {/* CTA row */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="bg-white text-gray-900 font-semibold rounded-full px-7 py-3.5
                hover:bg-gray-100 transition-all shadow-xl text-sm"
              style={{ minHeight: '48px' }}
            >
              Get started
            </button>
            <button
              onClick={() => navigate('/login')}
              className="text-white/80 hover:text-white text-sm font-medium flex items-center gap-2
                border border-white/30 rounded-full px-6 py-3.5 hover:border-white/60
                backdrop-blur transition-all"
              style={{ minHeight: '48px' }}
            >
              Sign in to portal
            </button>
          </div>
        </div>

        {/* ── Bottom right — slide dots + "Learn More" circle ────────── */}
        <div className="absolute bottom-10 right-8 md:right-12 flex flex-col items-center gap-4">

          {/* Learn More circle button — from the reference */}
          <button
            onClick={() => navigate('/login')}
            className="w-16 h-16 rounded-full bg-[#e8d5a0] text-gray-900 flex flex-col items-center
              justify-center text-xs font-semibold leading-tight hover:bg-[#f0e0b0] transition-all shadow-lg"
          >
            <span>Learn</span>
            <span>More</span>
            <span className="text-base">↓</span>
          </button>

          {/* Slide dots */}
          <div className="flex flex-col gap-2">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => { setFade(false); setTimeout(() => { setSlide(i); setFade(true); }, 400); }}
                className={`rounded-full transition-all duration-300 ${
                  i === slide ? 'h-6 w-2 bg-white' : 'h-2 w-2 bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ── Bottom stats strip ────────────────────────────────────────── */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 bg-black/30 backdrop-blur-sm">
          <div className="flex items-center justify-around max-w-lg px-6 py-3">
            {[
              { n: '9',    label: 'Roles'   },
              { n: '10',   label: 'Modules' },
              { n: '110+', label: 'Users'   },
              { n: '5',    label: 'Depts'   },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-white font-bold text-base leading-none">{s.n}</p>
                <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
