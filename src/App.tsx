import React, { useState, useEffect } from 'react';
import { UserProfile, Personality, Page, Goal, Habit } from './types';
import ProfileSetup from './components/ProfileSetup';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from './hooks/useAuth';
import { useFirestore } from './hooks/useFirestore';
import { LogIn, Zap } from 'lucide-react';
import type { LocalUser } from './hooks/useAuth';
import { cn } from './lib/utils';

const GlitchTransition = ({ isVisible }: { isVisible: boolean }) => (
  <AnimatePresence>
    {isVisible && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black pointer-events-none overflow-hidden"
      >
        <motion.div 
          animate={{ 
            x: [-40, 40, -20, 20, 0],
            opacity: [0.7, 1, 0.5, 1, 0],
            scale: [1, 1.1, 0.9, 1.05, 1]
          }}
          transition={{ duration: 0.2, repeat: 1 }}
          className="absolute inset-0 bg-orange-500/30 mix-blend-screen"
        />
        <motion.div 
          animate={{ 
            y: [-20, 20, -10, 10, 0],
            opacity: [0.5, 0.8, 0.3, 0.9, 0],
            skew: [0, 5, -5, 2, 0]
          }}
          transition={{ duration: 0.15, repeat: 2 }}
          className="absolute inset-0 bg-cyan-500/30 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20" />
      </motion.div>
    )}
  </AnimatePresence>
);

const QUOTES = [
  "The best way to predict the future is to create it.",
  "Your future self is watching you right now through memories.",
  "Discipline is choosing between what you want now and what you want most.",
  "The person you will be in 10 years depends on the habits you start today.",
  "Success is the sum of small efforts, repeated day in and day out."
];

export default function App() {
  const { user, loading: authLoading, login, logout } = useAuth();
  const { profile, loading: fsLoading, updateProfile, addGoal, addHabit } = useFirestore((user as any)?.uid);
  const [isGlitching, setIsGlitching] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('MAIN');
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  const [loginError, setLoginError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    fetch("/api/health")
      .then(res => res.ok ? setBackendStatus('online') : setBackendStatus('offline'))
      .catch(() => setBackendStatus('offline'));
  }, []);


  const handleLogin = async () => {
    setLoginError(null);
    await login();
  };

  const triggerGlitch = (callback: () => void) => {
    setIsGlitching(true);
    setTimeout(() => {
      callback();
      setTimeout(() => setIsGlitching(false), 200);
    }, 100);
  };

  const handleNavigate = (page: Page) => {
    triggerGlitch(() => setCurrentPage(page));
  };

  const handleInitialSetup = async (
    data: Omit<UserProfile, 'uid' | 'createdAt' | 'privacy'>,
    goals: Omit<Goal, 'id'>[],
    habits: Omit<Habit, 'id'>[]
  ) => {
    if (!user) return;
    
    await updateProfile({
      ...data,
      uid: user.uid,
      createdAt: Date.now(),
      privacy: 'private'
    });

    for (const goal of goals) {
      await addGoal(goal);
    }

    for (const habit of habits) {
      await addHabit(habit);
    }
  };

  if (authLoading || fsLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-orange-500"
        >
          <Zap size={48} />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-black relative overflow-hidden">
        <div className="atmosphere" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-12 rounded-3xl text-center space-y-8 max-w-md relative z-10"
        >
          <h1 className="text-5xl font-serif font-bold glitch-text" data-text="FUTURE SELF">FUTURE SELF</h1>
          <div className="space-y-2">
            <p className="text-white/60 leading-relaxed">
              Connect with your future. Wiser, stronger, and already waiting for you.
            </p>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-orange-500/60 text-xs italic font-serif"
            >
              "{quote}"
            </motion.p>
          </div>
          <div className="space-y-4">
            <button
              onClick={handleLogin}
              className="w-full py-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all group bg-orange-500 text-white hover:bg-orange-600"
            >
              <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
              Initialize Connection
            </button>
            
            {loginError && (
              <p className="text-red-500 text-xs font-medium animate-pulse">
                {loginError}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "relative h-screen overflow-hidden transition-colors duration-500",
        profile?.theme === 'light' ? "bg-white text-black" : "bg-black text-white",
        profile?.theme === 'light' ? "selection:bg-orange-500/10" : "selection:bg-orange-500/30"
      )}
      style={profile?.wallpaper ? {
        backgroundImage: `url(${profile.wallpaper})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      } : {}}
    >
      {profile?.wallpaper && <div className={cn("absolute inset-0 pointer-events-none", profile.theme === 'light' ? "bg-white/80" : "bg-black/80")} />}
      <div className="atmosphere" />
      <GlitchTransition isVisible={isGlitching} />
      
      <AnimatePresence mode="wait">
        {!profile ? (
          <motion.div
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            style={{ height: '100%' }}
          >
            <ProfileSetup onComplete={handleInitialSetup} />
          </motion.div>
        ) : (
          <motion.div
            key={`page-${currentPage}`}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ height: '100%' }}
          >
            {currentPage === 'DASHBOARD' ? (
              <Dashboard onNavigate={handleNavigate} />
            ) : (
              <ChatInterface 
                onNavigate={handleNavigate}
                currentPage={currentPage}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Logout */}
      <button 
        onClick={() => triggerGlitch(logout)}
        className="fixed bottom-4 left-4 z-[60] text-[10px] text-white/10 hover:text-white/40 uppercase tracking-widest transition-colors"
      >
        Terminate Connection
      </button>
    </div>
  );
}
