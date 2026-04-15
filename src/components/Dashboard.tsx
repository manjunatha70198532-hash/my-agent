import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { useFirestore } from '../hooks/useFirestore';
import { Page, Goal, Habit } from '../types';
import { 
  TrendingUp, 
  Target, 
  Calendar, 
  Zap, 
  ChevronRight, 
  MessageSquare, 
  User,
  BarChart2,
  Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  BarChart,
  Bar,
  Cell
} from 'recharts';

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { user } = useAuth();
  const { profile, goals, habits } = useFirestore(user?.uid);

  const skillData = profile?.skills.split(',').map(s => ({
    name: s.trim(),
    value: Math.floor(Math.random() * 40) + 60 // Simulated growth
  })) || [];

  const timelineData = [
    { year: '2024', value: 20 },
    { year: '2026', value: 35 },
    { year: '2028', value: 50 },
    { year: '2030', value: 65 },
    { year: '2032', value: 80 },
    { year: '2034', value: 100 },
  ];

  const completedGoals = goals.filter(g => g.completed).length;
  const goalProgress = goals.length > 0 ? (completedGoals / goals.length) * 100 : 0;

  return (
    <div className="h-full overflow-y-auto p-8 space-y-8 custom-scrollbar">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-serif font-bold glitch-text" data-text="MISSION CONTROL">MISSION CONTROL</h1>
          <p className="text-white/40 uppercase tracking-[0.3em] text-[10px]">Strategic Overview • 2024-2034</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('MAIN')}
            className="flex items-center gap-2 px-6 py-3 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-500 hover:bg-orange-500/20 transition-all group"
          >
            <MessageSquare size={18} />
            <span>Open Comms</span>
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={() => onNavigate('PROFILE')}
            className="w-12 h-12 rounded-full glass flex items-center justify-center text-white/60 hover:text-white transition-all"
          >
            <User size={20} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Future Timeline */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-cyan-400" size={20} />
              <h3 className="text-sm font-bold uppercase tracking-widest">Future Projection</h3>
            </div>
            <span className="text-[10px] text-cyan-400/60 uppercase font-mono">Confidence: 84%</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="year" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#06b6d4' }}
                />
                <Area type="monotone" dataKey="value" stroke="#06b6d4" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* AI Insights */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center gap-3">
            <Zap className="text-orange-500" size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">AI Insights</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
              <p className="text-[10px] text-orange-500 uppercase font-bold">Weekly Focus</p>
              <p className="text-sm text-white/80 leading-relaxed">
                "Your consistency in {habits[0]?.text || 'learning'} is building massive momentum. Double down on deep work."
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
              <p className="text-[10px] text-cyan-400 uppercase font-bold">Skill Gap</p>
              <p className="text-sm text-white/80 leading-relaxed">
                "To reach your 2034 projection, consider adding 'Strategic Thinking' to your skill stack."
              </p>
            </div>
          </div>
        </motion.div>

        {/* Skill Growth */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center gap-3">
            <Activity className="text-purple-400" size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Skill Evolution</h3>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillData}>
                <XAxis dataKey="name" hide />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {skillData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#a855f7' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Goal Progress */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center gap-3">
            <Target className="text-green-400" size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Goal Trajectory</h3>
          </div>
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                  className="stroke-white/5"
                  strokeDasharray="100, 100"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeWidth="3"
                />
                <motion.path
                  initial={{ strokeDasharray: "0, 100" }}
                  animate={{ strokeDasharray: `${goalProgress}, 100` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="stroke-green-400"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{Math.round(goalProgress)}%</span>
                <span className="text-[8px] text-white/40 uppercase">Complete</span>
              </div>
            </div>
            <div className="text-center space-y-1">
              <p className="text-xs text-white/60">{completedGoals} of {goals.length} objectives secured</p>
            </div>
          </div>
        </motion.div>

        {/* Habit Streaks */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center gap-3">
            <Calendar className="text-blue-400" size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Habit Momentum</h3>
          </div>
          <div className="space-y-4">
            {habits.slice(0, 3).map(habit => (
              <div key={habit.id} className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase tracking-wider">
                  <span className="text-white/60">{habit.text}</span>
                  <span className="text-blue-400">{habit.streak} Day Streak</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(habit.streak * 10, 100)}%` }}
                    className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
