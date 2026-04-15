import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, Goal, Habit, VoicePreference, Personality, Theme } from '../types';
import { Sparkles, ArrowRight, Plus, X, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface ProfileSetupProps {
  onComplete: (profile: Omit<UserProfile, 'uid' | 'createdAt' | 'privacy'>, goals: Omit<Goal, 'id'>[], habits: Omit<Habit, 'id'>[]) => void;
}

export default function ProfileSetup({ onComplete }: ProfileSetupProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState(25);
  const [dob, setDob] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [bio, setBio] = useState('');
  const [voicePreference, setVoicePreference] = useState<VoicePreference>('default');
  const [personality, setPersonality] = useState<Personality>('FUTURE_SELF');
  const [theme, setTheme] = useState<Theme>('dark');
  const [skills, setSkills] = useState('');
  const [goals, setGoals] = useState<string[]>(['']);
  const [habits, setHabits] = useState<string[]>(['']);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && goals.some(g => g.trim())) {
      const finalGoals: Omit<Goal, 'id'>[] = goals
        .filter(g => g.trim())
        .map(g => ({ text: g, completed: false }));
      
      const finalHabits: Omit<Habit, 'id'>[] = habits
        .filter(h => h.trim())
        .map(h => ({ text: h, streak: 0 }));

      onComplete({
        name,
        age,
        dob,
        hobbies,
        bio,
        voicePreference,
        personality,
        theme,
        skills,
      }, finalGoals, finalHabits);
    }
  };

  const addGoal = () => setGoals([...goals, '']);
  const removeGoal = (index: number) => setGoals(goals.filter((_, i) => i !== index));
  const updateGoal = (index: number, value: string) => {
    const newGoals = [...goals];
    newGoals[index] = value;
    setGoals(newGoals);
  };

  const addHabit = () => setHabits([...habits, '']);
  const removeHabit = (index: number) => setHabits(habits.filter((_, i) => i !== index));
  const updateHabit = (index: number, value: string) => {
    const newHabits = [...habits];
    newHabits[index] = value;
    setHabits(newHabits);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl w-full glass-card p-8 md:p-12 space-y-8"
      >
        <div className="text-center space-y-4">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-500/10 text-orange-500 mb-4"
          >
            <Sparkles size={32} />
          </motion.div>
          <h1 className="text-4xl font-serif font-bold tracking-tight">Meet Your Future Self</h1>
          <p className="text-white/60 text-lg max-w-md mx-auto">
            To connect with the person you are becoming, I need to understand your current path.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Your Name</label>
              <input
                required
                type="text"
                placeholder="What should I call you?"
                className="w-full input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Current Age</label>
              <input
                required
                type="number"
                min="1"
                max="120"
                className="w-full input-field"
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Date of Birth</label>
              <input
                type="date"
                className="w-full input-field"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Hobbies</label>
              <input
                type="text"
                placeholder="Reading, Gaming..."
                className="w-full input-field"
                value={hobbies}
                onChange={(e) => setHobbies(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Skills (Comma separated)</label>
            <input
              type="text"
              placeholder="Coding, Design, Public Speaking..."
              className="w-full input-field"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white/40 uppercase tracking-wider">About You (Bio / Role)</label>
            <input
              type="text"
              placeholder="e.g. Student, aspiring developer, etc."
              className="w-full input-field"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Voice Preference</label>
              <div className="grid grid-cols-1 gap-2">
                {(['default', 'indian-male', 'indian-female'] as VoicePreference[]).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setVoicePreference(pref)}
                    className={cn(
                      "px-3 py-2 rounded-xl border text-xs font-medium transition-all",
                      voicePreference === pref 
                        ? "bg-orange-500 border-orange-500 text-white" 
                        : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                    )}
                  >
                    {pref.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Initial Theme</label>
              <div className="grid grid-cols-1 gap-2">
                {(['dark', 'light'] as Theme[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={cn(
                      "px-3 py-2 rounded-xl border text-xs font-medium transition-all",
                      theme === t 
                        ? "bg-cyan-500 border-cyan-500 text-white" 
                        : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                    )}
                  >
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Future Self Personality</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {(['FUTURE_SELF', 'STRICT_MENTOR', 'CHARISMATIC_FUTURE', 'BALANCED_FUTURE'] as Personality[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPersonality(p)}
                  className={cn(
                    "px-3 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all",
                    personality === p 
                      ? "bg-orange-500 border-orange-500 text-white" 
                      : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                  )}
                >
                  {p.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Your Big Goals</label>
              <button type="button" onClick={addGoal} className="text-orange-500 hover:text-orange-400 flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                <Plus size={14} /> Add Goal
              </button>
            </div>
            <div className="space-y-3">
              {goals.map((goal, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    required={index === 0}
                    type="text"
                    placeholder={`Goal #${index + 1}`}
                    className="flex-1 input-field"
                    value={goal}
                    onChange={(e) => updateGoal(index, e.target.value)}
                  />
                  {goals.length > 1 && (
                    <button type="button" onClick={() => removeGoal(index)} className="p-2 text-white/20 hover:text-red-500 transition-colors">
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Daily Habits</label>
              <button type="button" onClick={addHabit} className="text-orange-500 hover:text-orange-400 flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                <Plus size={14} /> Add Habit
              </button>
            </div>
            <div className="space-y-3">
              {habits.map((habit, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    required={index === 0}
                    type="text"
                    placeholder={`Habit #${index + 1}`}
                    className="flex-1 input-field"
                    value={habit}
                    onChange={(e) => updateHabit(index, e.target.value)}
                  />
                  {habits.length > 1 && (
                    <button type="button" onClick={() => removeHabit(index)} className="p-2 text-white/20 hover:text-red-500 transition-colors">
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white/40 uppercase tracking-wider">Current Skills</label>
            <textarea
              placeholder="What are you good at? What are you learning?"
              className="w-full input-field min-h-[80px] resize-none"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full btn-primary flex items-center justify-center gap-2 text-lg py-4"
          >
            Step into the Future
            <ArrowRight size={20} />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
