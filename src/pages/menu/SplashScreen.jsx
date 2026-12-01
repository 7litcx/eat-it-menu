import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/menu');
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="relative min-h-screen bg-[#090a0d] text-white flex flex-col items-center justify-between p-6 select-none overflow-hidden font-cairo">
      {/* Decorative Orange Background Swooshes */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-primary-500/15 rounded-full blur-3xl pointer-events-none" />
      
      {/* Top Left Swoosh Accent matching Screen 1 */}
      <div className="absolute top-0 left-0 w-28 h-28 pointer-events-none opacity-80">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          <path d="M0,0 Q60,10 50,70 Q40,30 0,20 Z" fill="#ff5a00" />
          <path d="M0,0 Q80,20 70,90 Q50,40 0,35 Z" fill="#ff7a1a" opacity="0.4" />
        </svg>
      </div>

      {/* Bottom Right Swoosh Accent matching Screen 1 */}
      <div className="absolute bottom-0 right-0 w-32 h-32 pointer-events-none opacity-80">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          <path d="M100,100 Q40,90 50,30 Q60,70 100,80 Z" fill="#ff5a00" />
          <path d="M100,100 Q20,80 30,10 Q50,60 100,65 Z" fill="#ff7a1a" opacity="0.4" />
        </svg>
      </div>

      {/* Top Header / Eat it Logo */}
      <div className="pt-10 flex flex-col items-center z-10 animate-fade-in-up">
        <img
          src="/logo.jpg"
          alt="Eat it"
          className="h-20 w-auto object-contain drop-shadow-[0_10px_25px_rgba(255,90,0,0.25)] rounded-2xl"
        />
      </div>

      {/* Hero Burger Image matching Screen 1 */}
      <div className="relative my-auto z-10 flex flex-col items-center">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          {/* Subtle glow underneath burger */}
          <div className="absolute inset-4 rounded-full bg-gradient-to-t from-primary-500/30 to-amber-500/5 blur-2xl" />
          
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=90"
            alt="Eat It Crispy Burger"
            className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)] animate-bounce-subtle transform hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Punchy Slogan matching Screen 1 */}
        <div className="text-center mt-6 space-y-1">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            طعم <span className="text-primary-500 underline decoration-primary-500/50 decoration-wavy">لا يُقاوم</span>
          </h1>
          <p className="text-xs text-gray-400 font-medium tracking-wide">
            برجر مشوي ودجاج مقرمش طازج يومياً
          </p>
        </div>
      </div>

      {/* Bottom Loading Indicator / Action */}
      <div className="pb-8 flex flex-col items-center z-10 space-y-4">
        {/* Circular spinner matching Screen 1 */}
        <div className="w-8 h-8 rounded-full border-2 border-primary-500/20 border-t-primary-500 animate-spin" />

        <button
          onClick={() => navigate('/menu')}
          className="flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-gray-400 hover:text-primary-500 transition-colors"
        >
          <span>تخطي والدخول للمنيو</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
