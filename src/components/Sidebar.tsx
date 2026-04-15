import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Goal, Habit, VoicePreference, Personality, Theme, Page } from '../types';
import { X, Target, Zap, Clock, CheckCircle2, Circle, Flame, Volume2, Sparkles, Palette, Image as ImageIcon, Sun, Moon } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  profile: UserProfile;
  goals: Goal[];
  habits: Habit[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onPersonalityChange: (personality: Personality) => void;
  onUpdateGoal: (id: string, data: Partial<Goal>) => void;
  onUpdateHabit: (id: string, data: Partial<Habit>) => void;
  onNavigate?: (page: Page) => void;
}

const BLACK_WALLPAPERS = [
  "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070",
  "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070",
  "https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2070",
  "https://images.unsplash.com/photo-1514343381859-d9047b6c4cd1?q=80&w=2070",
  "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?q=80&w=2070",
  "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=2070",
  "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=2070",
  "https://images.unsplash.com/photo-1506318137071-a8e063b4b477?q=80&w=2070",
  "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?q=80&w=2070",
  "https://images.unsplash.com/photo-1464802686167-b939a67e06a1?q=80&w=2070",
  "https://images.unsplash.com/photo-1516339901600-2e1a62dc0c45?q=80&w=2070",
  "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2070"
];

const WHITE_WALLPAPERS = [
  "https://images.unsplash.com/photo-1518655061710-5ccf392c275a?q=80&w=2070",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2070",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070",
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070",
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?q=80&w=2070",
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=2070",
  "https://images.unsplash.com/photo-1531973576160-7125cd663d86?q=80&w=2070",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2070",
  "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?q=80&w=2070",
  "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=2070",
  "https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=2070",
  "https://images.unsplash.com/photo-1506477331477-33d5d8b3dc85?q=80&w=2070"
];

export default function Sidebar({ 
  profile, goals, habits, isOpen, onClose, onUpdateProfile, onPersonalityChange, onUpdateGoal, onUpdateHabit, onNavigate 
}: SidebarProps) {
  const toggleGoal = (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
      onUpdateGoal(goalId, { completed: !goal.completed, completedAt: !goal.completed ? Date.now() : undefined });
    }
  };

  const completeHabit = (habitId: string) => {
    const habit = habits.find(h => h.id === habitId);
    if (habit) {
      const today = new Date().setHours(0, 0, 0, 0);
      const last = habit.lastCompleted ? new Date(habit.lastCompleted).setHours(0, 0, 0, 0) : 0;
      
      if (last === today) return;

      const yesterday = today - 86400000;
      const newStreak = last === yesterday ? habit.streak + 1 : 1;
      
      onUpdateHabit(habitId, { streak: newStreak, lastCompleted: Date.now() });
    }
  };

  const completedGoalsCount = goals.filter(g => g.completed).length;
  const progress = goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-sm glass z-50 p-8 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-12">
              <h3 className="font-serif text-2xl font-bold">Your 2026 Self</h3>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-10">
              {/* Goals Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-orange-500">
                    <Target size={20} />
                    <h4 className="text-xs font-bold uppercase tracking-widest">Goal Progress</h4>
                  </div>
                  <span className="text-xs font-mono text-white/40">{progress}%</span>
                </div>
                
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-orange-500"
                  />
                </div>

                <div className="space-y-2">
                  {goals.map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={cn(
                        "w-full flex items-start gap-3 p-3 rounded-xl border transition-all text-left",
                        goal.completed 
                          ? "bg-orange-500/10 border-orange-500/20 text-white/60" 
                          : "bg-white/5 border-white/5 text-white/80 hover:bg-white/10"
                      )}
                    >
                      {goal.completed ? <CheckCircle2 size={18} className="text-orange-500 mt-0.5" /> : <Circle size={18} className="text-white/20 mt-0.5" />}
                      <span className={cn("text-sm", goal.completed && "line-through")}>{goal.text}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Habits Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-blue-400">
                  <Clock size={20} />
                  <h4 className="text-xs font-bold uppercase tracking-widest">Daily Habits</h4>
                </div>
                <div className="space-y-2">
                  {habits.map((habit) => {
                    const isDoneToday = habit.lastCompleted && new Date(habit.lastCompleted).setHours(0,0,0,0) === new Date().setHours(0,0,0,0);
                    return (
                      <div
                        key={habit.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => completeHabit(habit.id)}
                            className={cn(
                              "p-1.5 rounded-lg transition-all",
                              isDoneToday ? "bg-blue-500 text-white" : "bg-white/10 text-white/20 hover:text-white"
                            )}
                          >
                            <CheckCircle2 size={16} />
                          </button>
                          <span className="text-sm text-white/80">{habit.text}</span>
                        </div>
                        <div className="flex items-center gap-1 text-orange-500">
                          <Flame size={14} className={cn(habit.streak === 0 && "text-white/10")} />
                          <span className="text-xs font-mono font-bold">{habit.streak}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-purple-400">
                  <Zap size={20} />
                  <h4 className="text-xs font-bold uppercase tracking-widest">Current Skills</h4>
                </div>
                <p className="text-white/70 text-sm leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                  {profile.skills || "No skills listed yet."}
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-orange-500">
                  <Sparkles size={20} />
                  <h4 className="text-xs font-bold uppercase tracking-widest">Personality</h4>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {(['FUTURE_SELF', 'STRICT_MENTOR', 'ZEN_MASTER', 'TECH_BILLIONAIRE', 'WARNING_FUTURE', 'BALANCED_FUTURE', 'CHARISMATIC_FUTURE'] as Personality[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => onPersonalityChange(p)}
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border text-sm font-medium transition-all text-left flex items-center justify-between",
                        profile.personality === p 
                          ? "bg-orange-500/10 border-orange-500/30 text-white" 
                          : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                      )}
                    >
                      <span>{p.replace('_', ' ')}</span>
                      {profile.personality === p && <CheckCircle2 size={16} className="text-orange-500" />}
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-green-400">
                  <Volume2 size={20} />
                  <h4 className="text-xs font-bold uppercase tracking-widest">Voice Setting</h4>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {(['default', 'indian-male', 'indian-female'] as VoicePreference[]).map((pref) => (
                    <button
                      key={pref}
                      onClick={() => onUpdateProfile({ ...profile, voicePreference: pref })}
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border text-sm font-medium transition-all text-left flex items-center justify-between",
                        profile.voicePreference === pref 
                          ? "bg-green-500/10 border-green-500/30 text-white" 
                          : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                      )}
                    >
                      <span>{pref.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</span>
                      {profile.voicePreference === pref && <CheckCircle2 size={16} className="text-green-500" />}
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Palette size={20} />
                  <h4 className="text-xs font-bold uppercase tracking-widest">Theme & Wallpaper</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  {(['dark', 'light'] as Theme[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => onUpdateProfile({ ...profile, theme: t })}
                      className={cn(
                        "flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold uppercase tracking-widest transition-all",
                        profile.theme === t 
                          ? "bg-cyan-500/20 border-cyan-500/40 text-white" 
                          : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                      )}
                    >
                      {t === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                      {t}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-white/40 mb-2">
                    <ImageIcon size={14} />
                    <span className="text-[10px] uppercase tracking-widest">Select 3D Wallpaper</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(profile.theme === 'light' ? WHITE_WALLPAPERS : BLACK_WALLPAPERS).map((url, i) => (
                      <button
                        key={i}
                        onClick={() => onUpdateProfile({ ...profile, wallpaper: url })}
                        className={cn(
                          "aspect-square rounded-lg border-2 overflow-hidden transition-all hover:scale-105",
                          profile.wallpaper === url ? "border-cyan-500 shadow-lg shadow-cyan-500/20" : "border-transparent opacity-60 hover:opacity-100"
                        )}
                      >
                        <img src={url} alt={`Wallpaper ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <div className="pt-8 border-t border-white/5 space-y-4">
                <button
                  onClick={() => {
                    onClose();
                    onNavigate?.('HISTORY');
                  }}
                  className="w-full py-4 glass border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-widest text-yellow-500 hover:bg-white/5 transition-all flex items-center justify-center gap-2"
                >
                  <Clock size={16} />
                  View Chronicles
                </button>
                <p className="text-[10px] text-white/20 uppercase tracking-[0.3em] text-center">
                  Connection established across 10 years
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
