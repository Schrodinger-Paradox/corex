import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SLIDES = [
  {
    bg:      'from-[#0d3f52] via-[#1a5f7a] to-[#0a7ea4]',
    tag:     'Campus Life',
    heading: 'Everything campus,\nin one place.',
    sub:     'Attendance, gate passes, events and complaints — managed seamlessly.',
    emoji:   '🎓',
  },
  {
    bg:      'from-[#1a3a52] via-[#1a5f7a] to-[#154e65]',
    tag:     'Smart Attendance',
    heading: 'Know your\nattendance instantly.',
    sub:     'Real-time percentage, shortage alerts and OD tracking for every student.',
    emoji:   '📊',
  },
  {
    bg:      'from-[#0a2e3d] via-[#1a5f7a] to-[#e8a020]/80',
    tag:     'Secure Gate Pass',
    heading: 'Leave campus\nsafely and fast.',
    sub:     'QR-based gate passes, geo-fencing, parent SMS and warden approval.',
    emoji:   '🚪',
  },
];

export default function WelcomePage() {
  const navigate          = useNavigate();
  const [slide, setSlide] = useState(0);
  const [fade,  setFade]  = useState(true);

  // Auto-advance slides
  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setSlide(s => (s + 1) % SLIDES.length);
        setFade(true);
      }, 400);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[slide]!;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${current.bg} transition-all duration-700 flex flex-col`}>

      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />

      {/* Animated blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 blur-3xl animate-pulse" style={{ animationDuration: '5s' }} />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#e8a020]/10 blur-3xl animate-pulse" style={{ animationDuration: '7s', animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/3 blur-3xl animate-pulse" style={{ animationDuration: '9s', animationDelay: '2s' }} />
      </div>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-sm select-none border border-white/30">
            CX
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">COREX</p>
            <p className="text-white/50 text-xs leading-tight">SDNB Vaishnav College</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/login')}
          className="text-sm font-medium text-white/80 hover:text-white border border-white/30 hover:border-white/60
            rounded-xl px-5 py-2 backdrop-blur transition-all"
        >
          Sign in
        </button>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">

        {/* Big emoji icon */}
        <div
          className={`text-7xl mb-6 select-none transition-all duration-400 ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}
          style={{ filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.3))' }}
        >
          {current.emoji}
        </div>

        {/* Tag */}
        <div className={`transition-all duration-400 ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[#e8a020] bg-[#e8a020]/10 border border-[#e8a020]/30 rounded-full px-4 py-1 mb-4">
            {current.tag}
          </span>
        </div>

        {/* Heading */}
        <h1
          className={`text-4xl md:text-5xl font-bold text-white leading-tight mb-4 max-w-lg transition-all duration-400 ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
          style={{ whiteSpace: 'pre-line' }}
        >
          {current.heading}
        </h1>

        {/* Subtext */}
        <p className={`text-white/60 text-base max-w-sm leading-relaxed mb-10 transition-all duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`}>
          {current.sub}
        </p>

        {/* CTA */}
        <button
          onClick={() => navigate('/login')}
          className="bg-white text-[#1a5f7a] font-semibold rounded-2xl px-8 py-4 text-sm shadow-2xl
            hover:bg-gray-50 active:scale-95 transition-all duration-150"
          style={{ minHeight: '52px' }}
        >
          Get started →
        </button>

        {/* Dot indicators */}
        <div className="flex gap-2 mt-10">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => { setFade(false); setTimeout(() => { setSlide(i); setFade(true); }, 300); }}
              className={`rounded-full transition-all duration-300 ${i === slide ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/30 hover:bg-white/50'}`}
            />
          ))}
        </div>
      </main>

      {/* Stats strip */}
      <div className="relative z-10 border-t border-white/10 backdrop-blur-sm bg-white/5">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-around">
          {[
            { n: '9',    label: 'Roles'    },
            { n: '10',   label: 'Modules'  },
            { n: '110+', label: 'Users'    },
            { n: '5',    label: 'Depts'    },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-white font-bold text-lg leading-none">{s.n}</p>
              <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
