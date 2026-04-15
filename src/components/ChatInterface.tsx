import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Message, Mode, DecisionTree, Personality, Page, EmotionData } from '../types';
import { generateFutureSelfResponse, generateAvatarPrompt } from '../services/futureSelfService';
import { 
  Send, 
  User, 
  Sparkles, 
  Loader2, 
  Info, 
  Download, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Volume2, 
  VolumeX, 
  Zap, 
  Smile, 
  Edit3, 
  Save,
  LayoutDashboard,
  Brain,
  History,
  Milestone,
  Settings,
  Heart,
  MoreHorizontal,
  PlusCircle,
  Camera,
  Mic,
  Image as ImageIcon,
  Clock,
  ThumbsUp
} from 'lucide-react';
import { cn } from '../lib/utils';
import ModeSelector from './ModeSelector';
import Sidebar from './Sidebar';
import { format } from 'date-fns';
import { useVoice } from '../hooks/useVoice';
import { useAuth } from '../hooks/useAuth';
import { useFirestore } from '../hooks/useFirestore';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';

interface ChatInterfaceProps {
  onNavigate: (page: Page) => void;
  currentPage: Page;
}

export default function ChatInterface({ onNavigate, currentPage }: ChatInterfaceProps) {
  const { user } = useAuth();
  const { profile, messages, goals, habits, updateProfile, addMessage, updateMessage, updateGoal, updateHabit } = useFirestore((user as any)?.uid);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState<Mode>('GENERAL');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [likedMessages, setLikedMessages] = useState<Set<string>>(new Set());
  const [activeReactionId, setActiveReactionId] = useState<string | null>(null);
  
  // Edit Profile State
  const [editName, setEditName] = useState(profile?.name || '');
  const [editBio, setEditBio] = useState(profile?.bio || '');
  const [editDob, setEditDob] = useState(profile?.dob || '');
  const [editHobbies, setEditHobbies] = useState(profile?.hobbies || '');
  const [editSkills, setEditSkills] = useState(profile?.skills || '');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { speak, stop, isSpeaking } = useVoice(profile?.voicePreference || 'default');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const initAvatar = async () => {
      if (profile && !profile.avatarUrl) {
        const seed = await generateAvatarPrompt(profile);
        const url = `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&style=circle&backgroundColor=b6e3f4,c0aede,d1d4f9`;
        await updateProfile({ avatarUrl: url });
      }
    };
    initAvatar();
  }, [profile]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === 'model' && autoVoice && !isLoading) {
      speak(lastMessage.content);
      setSpeakingMessageId(lastMessage.id);
    }
  }, [messages, autoVoice, isLoading, speak]);

  useEffect(() => {
    if (!isSpeaking) {
      setSpeakingMessageId(null);
    }
  }, [isSpeaking]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || !profile) return;

    stop();

    const userMessage: Omit<Message, "id"> = {
      role: 'user',
      content: input,
      timestamp: Date.now(),
      mode: currentMode,
    };

    const historySnapshot = [...messages, { ...userMessage, id: `tmp_${Date.now()}` } as Message];
    await addMessage(userMessage);
    setInput('');
    setIsLoading(true);

    try {
      const result = await generateFutureSelfResponse(profile, historySnapshot, currentMode, goals, habits);
      
      const modelMessage: Omit<Message, "id"> = {
        role: 'model',
        content: result.text || "I'm having trouble connecting with my past self right now.",
        timestamp: Date.now(),
        ...(result.decisionTree && { decisionTree: result.decisionTree }),
      };

      await addMessage(modelMessage);
    } catch (error) {
      console.error("❌ Error in handleSend:", error);
      const errorMessage: Omit<Message, "id"> = {
        role: 'model',
        content: "I'm having trouble connecting with my past self. Please check the console for details and try again.",
        timestamp: Date.now(),
      };
      await addMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    const msg = messages.find(m => m.id === messageId);
    if (!msg) return;
    
    const currentReactions = msg.reactions || [];
    let newReactions: string[];
    
    if (currentReactions.includes(emoji)) {
      newReactions = currentReactions.filter(r => r !== emoji);
    } else {
      newReactions = [...currentReactions, emoji];
    }
    
    await updateMessage(messageId, { reactions: newReactions });
    setActiveReactionId(null);
  };

  const analyzeEmotions = (): EmotionData[] => {
    const userMessages = (messages || []).filter(m => m.role === 'user').map(m => m.content.toLowerCase());
    const text = userMessages.join(' ');
    
    const keywords = {
      Joy: ['happy', 'excited', 'great', 'good', 'love', 'amazing', 'goal', 'success', 'proud', 'joy'],
      Anger: ['angry', 'mad', 'hate', 'frustrated', 'annoyed', 'stupid', 'fail', 'bad', 'worst'],
      Sadness: ['sad', 'unhappy', 'lonely', 'depressed', 'crying', 'sorry', 'regret', 'lost'],
      Fear: ['scared', 'afraid', 'worry', 'anxious', 'nervous', 'panic', 'fear', 'uncertain'],
      Determination: ['will', 'must', 'can', 'do', 'focus', 'discipline', 'hard', 'work', 'grit']
    };

    const counts = Object.keys(keywords).reduce((acc, key) => {
      const words = keywords[key as keyof typeof keywords];
      const count = words.reduce((c, word) => c + (text.split(word).length - 1), 0);
      acc[key] = count;
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    
    const colors = {
      Joy: '#fbbf24',
      Anger: '#ef4444',
      Sadness: '#3b82f6',
      Fear: '#a855f7',
      Determination: '#ff4e00'
    };

    return Object.keys(counts).map(key => ({
      label: key,
      value: Math.round((counts[key] / total) * 100) || (key === 'Determination' ? 20 : 10),
      color: colors[key as keyof typeof colors]
    }));
  };

  const handleSaveProfile = () => {
    if (!profile) return;
    updateProfile({
      name: editName,
      bio: editBio,
      dob: editDob,
      hobbies: editHobbies,
      skills: editSkills
    });
    onNavigate('PROFILE');
  };

  const exportChat = () => {
    const chatText = (messages || []).map(m => {
      const role = m.role === 'user' ? 'YOU' : profile?.personality?.replace('_', ' ') || 'FUTURE SELF';
      const time = format(m.timestamp, 'yyyy-MM-dd HH:mm');
      let content = m.content;
      if (m.decisionTree) {
        content += '\n\nDECISION TREE:\n' + JSON.stringify(m.decisionTree, null, 2);
      }
      return `[${time}] ${role}:\n${content}\n-------------------`;
    }).join('\n\n');

    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `future-self-chat-${format(Date.now(), 'yyyyMMdd')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleLike = (id: string) => {
    setLikedMessages(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const QUICK_ACTIONS = [
    "How is my health in 2034?",
    "What was my biggest mistake?",
    "Am I happy?",
    "Tell me a secret about my future.",
  ];

  const COMMON_EMOJIS = ["😊", "🚀", "💪", "⏳", "🔥", "✨", "🧠", "🎯", "🌟", "🙌"];
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  if (!profile) return null;

  if (currentPage === 'HISTORY') {
    return (
      <div className="h-screen overflow-y-auto p-8 max-w-4xl mx-auto space-y-8 custom-scrollbar">
        <header className="flex items-center justify-between">
          <h2 className="text-3xl font-serif font-bold glitch-text" data-text="CHRONICLES">CHRONICLES</h2>
          <button onClick={() => onNavigate('MAIN')} className="p-3 bg-white/5 rounded-full hover:bg-white/10">
            <XCircle size={20} />
          </button>
        </header>
        <div className="space-y-4">
          {(!messages || messages.length === 0) ? (
            <div className="text-center py-20 text-white/20">
              <History size={48} className="mx-auto mb-4 opacity-20" />
              <p>No chronicles recorded yet.</p>
            </div>
          ) : (
            (messages || []).map((msg, i) => (
              <div key={msg.id} className="glass p-4 rounded-2xl border border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest",
                    msg.role === 'user' ? "text-blue-400" : "text-orange-500"
                  )}>
                    {msg.role === 'user' ? 'PAST YOU' : 'FUTURE YOU'}
                  </span>
                  <span className="text-[10px] text-white/20">{format(msg.timestamp, 'MMM d, yyyy HH:mm')}</span>
                </div>
                <p className="text-sm text-white/80 leading-relaxed">{msg.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (currentPage === 'PROFILE') {
    return (
      <div className="h-screen overflow-y-auto p-8 max-w-2xl mx-auto space-y-8 custom-scrollbar">
        <header className="flex items-center justify-between">
          <h2 className="text-3xl font-serif font-bold glitch-text" data-text="USER DOSSIER">USER DOSSIER</h2>
          <div className="flex gap-2">
            <button 
              onClick={() => onNavigate('EDIT_PROFILE')} 
              className="p-3 bg-white/5 rounded-full hover:bg-white/10 text-orange-500"
              title="Edit Profile"
            >
              <Edit3 size={20} />
            </button>
            <button onClick={() => onNavigate('MAIN')} className="p-3 bg-white/5 rounded-full hover:bg-white/10">
              <XCircle size={20} />
            </button>
          </div>
        </header>
        <div className="space-y-6 glass p-8 rounded-3xl border border-white/10">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-white/40">Name</label>
              <p className="text-xl">{profile.name}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-white/40">DOB</label>
              <p className="text-xl">{profile.dob || 'Not set'}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-white/40">Age</label>
              <p className="text-xl">{profile.age}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-white/40">Personality</label>
              <p className="text-xl text-orange-500">{profile.personality?.replace('_', ' ')}</p>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40">Hobbies</label>
            <p className="text-lg">{profile.hobbies || 'None listed'}</p>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40">Bio</label>
            <p className="text-lg text-white/70 italic leading-relaxed">{profile.bio}</p>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40">Skills</label>
            <p className="text-lg">{profile.skills || 'None listed'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'EDIT_PROFILE') {
    return (
      <div className="h-screen overflow-y-auto p-8 max-w-2xl mx-auto space-y-8 custom-scrollbar">
        <header className="flex items-center justify-between">
          <h2 className="text-3xl font-serif font-bold glitch-text" data-text="EDIT DOSSIER">EDIT DOSSIER</h2>
          <button onClick={() => onNavigate('PROFILE')} className="p-3 bg-white/5 rounded-full hover:bg-white/10">
            <XCircle size={20} />
          </button>
        </header>
        <div className="space-y-6 glass p-8 rounded-3xl border border-white/10">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40">Full Name</label>
              <input 
                className="w-full input-field" 
                value={editName} 
                onChange={e => setEditName(e.target.value)} 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40">DOB</label>
                <input 
                  type="date"
                  className="w-full input-field" 
                  value={editDob} 
                  onChange={e => setEditDob(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40">Hobbies</label>
                <input 
                  className="w-full input-field" 
                  value={editHobbies} 
                  onChange={e => setEditHobbies(e.target.value)} 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40">Bio / Role</label>
              <textarea 
                className="w-full input-field h-24 resize-none" 
                value={editBio} 
                onChange={e => setEditBio(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-white/40">Skills</label>
              <input 
                className="w-full input-field" 
                value={editSkills} 
                onChange={e => setEditSkills(e.target.value)} 
              />
            </div>
          </div>
          <button 
            onClick={handleSaveProfile}
            className="w-full py-4 bg-orange-500 text-white rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all"
          >
            <Save size={20} />
            Save Dossier
          </button>
        </div>
      </div>
    );
  }

  if (currentPage === 'TIMELINE') {
    return (
      <div className="h-screen overflow-y-auto p-8 max-w-4xl mx-auto space-y-8 custom-scrollbar">
        <header className="flex items-center justify-between">
          <h2 className="text-3xl font-serif font-bold glitch-text" data-text="FUTURE TIMELINE">FUTURE TIMELINE</h2>
          <button onClick={() => onNavigate('MAIN')} className="p-3 bg-white/5 rounded-full hover:bg-white/10">
            <XCircle size={20} />
          </button>
        </header>
        <div className="relative space-y-12 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-orange-500/20 before:to-transparent">
          {[2026, 2028, 2030, 2032, 2034].map((year, i) => (
            <motion.div 
              key={year}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/30 bg-black z-10 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              </div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass p-6 rounded-2xl border border-white/10 hover:border-orange-500/30 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <time className="font-mono text-orange-500 font-bold">{year}</time>
                  <span className="text-[10px] uppercase tracking-widest text-white/20">Phase {i + 1}</span>
                </div>
                <p className="text-sm text-white/60 leading-relaxed">
                  {i === 0 && "Foundation Phase: Establishing habits and core skills."}
                  {i === 1 && "Growth Phase: Scaling impact and deepening expertise."}
                  {i === 2 && "Pivot Phase: Navigating major life decisions and career shifts."}
                  {i === 3 && "Mastery Phase: Achieving peak performance and mentorship."}
                  {i === 4 && "Legacy Phase: Living the life you've built over the decade."}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPage === 'EMOTIONS') {
    const emotionData = analyzeEmotions();
    return (
      <div className="h-screen overflow-y-auto p-8 max-w-4xl mx-auto space-y-8 custom-scrollbar">
        <header className="flex items-center justify-between">
          <h2 className="text-3xl font-serif font-bold glitch-text" data-text="EMOTIONAL SPECTRUM">EMOTIONAL SPECTRUM</h2>
          <button onClick={() => onNavigate('MAIN')} className="p-3 bg-white/5 rounded-full hover:bg-white/10">
            <XCircle size={20} />
          </button>
        </header>
        <div className="glass p-8 rounded-3xl border border-white/10 space-y-8">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emotionData} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="label" 
                  type="category" 
                  stroke="rgba(255,255,255,0.4)" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                  {emotionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {emotionData.map(e => (
              <div key={e.label} className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-white/40">{e.label}</p>
                <p className="text-xl font-bold" style={{ color: e.color }}>{e.value}%</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-layout">
      <Sidebar 
        profile={profile} 
        goals={goals}
        habits={habits}
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onUpdateProfile={updateProfile}
        onPersonalityChange={(p) => updateProfile({ personality: p })}
        onUpdateGoal={updateGoal}
        onUpdateHabit={updateHabit}
        onNavigate={onNavigate}
      />

      {/* Header */}
      <header className={cn(
        "p-6 flex items-center justify-between border-b z-10",
        profile.theme === 'light' ? "border-black/5 bg-white/40 backdrop-blur-md" : "border-white/5 bg-black/40 backdrop-blur-md"
      )}>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('PROFILE')}
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center border hover:scale-110 transition-transform overflow-hidden",
              profile.theme === 'light' ? "bg-orange-500/10 text-orange-600 border-orange-500/20" : "bg-orange-500/20 text-orange-500 border-orange-500/30"
            )}
          >
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt="Future Self" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User size={24} />
            )}
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={cn(
                "font-serif text-xl font-bold glitch-text",
                profile.theme === 'light' ? "text-black" : "text-white"
              )} data-text={profile.personality?.replace('_', ' ')}>
                {profile.personality?.replace('_', ' ') || 'Future Self'}
              </h2>
              {currentMode === 'MOTIVATION' && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="px-2 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-[8px] font-bold text-yellow-500 uppercase tracking-widest"
                >
                  Fun Mode Active
                </motion.div>
              )}
              {process.env.GROQ_API_KEY && (
                <div className="px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/30 text-[8px] font-bold text-blue-400 uppercase tracking-widest">
                  Groq Active
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-orange-500 font-bold uppercase tracking-widest">{profile.name}</p>
              <span className="text-white/20">•</span>
              <p className="text-xs text-white/40 uppercase tracking-widest">Age {profile.age + 10} • 2034</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onNavigate('HISTORY')}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-yellow-400 transition-all"
            title="Chronicles"
          >
            <History size={20} />
          </button>
          <button 
            onClick={() => onNavigate('TIMELINE')}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-green-400 transition-all"
            title="Future Timeline"
          >
            <Milestone size={20} />
          </button>
          <button 
            onClick={() => onNavigate('DASHBOARD')}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-cyan-400 transition-all"
            title="Mission Control"
          >
            <LayoutDashboard size={20} />
          </button>
          <button 
            onClick={() => onNavigate('EMOTIONS')}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-purple-400 transition-all"
            title="Emotional Spectrum"
          >
            <Smile size={20} />
          </button>
          <button 
            onClick={exportChat}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-all"
            title="Export History"
          >
            <Download size={20} />
          </button>
          <button 
            onClick={() => {
              const nextValue = !autoVoice;
              setAutoVoice(nextValue);
              if (!nextValue) stop();
            }}
            className={cn(
              "p-3 rounded-full transition-all",
              isSpeaking ? "bg-red-500/20 text-red-500 animate-pulse" :
              autoVoice ? "bg-orange-500/20 text-orange-500" : "bg-white/5 text-white/40"
            )}
          >
            {isSpeaking ? <VolumeX size={20} /> : autoVoice ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-all"
            title="Settings & Profile"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="chat-messages custom-scrollbar">
        <AnimatePresence initial={false}>
          {(messages || []).map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "flex flex-col max-w-[85%] group",
                msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
              )}
              onDoubleClick={() => toggleLike(msg.id)}
            >
              <div className={cn("flex items-end gap-2", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                {msg.role === 'model' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-pink-500 flex items-center justify-center text-white shrink-0 mb-1 overflow-hidden border border-white/20 shadow-lg">
                    {profile.avatarUrl ? (
                      <img src={profile.avatarUrl} alt="Future Self" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Sparkles size={16} />
                    )}
                  </div>
                )}
                <div className="relative">
                  <div className={cn(
                    "chat-bubble px-4 py-2.5 rounded-[22px] text-[15px] leading-relaxed shadow-sm",
                    msg.role === 'user'
                      ? "bg-gradient-to-tr from-blue-600 to-purple-600 text-white rounded-br-none"
                      : "bg-white/10 text-white border border-white/5 rounded-bl-none"
                  )}>
                    {msg.content}
                    
                    {msg.decisionTree && (
                      <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                        <div className="flex items-center gap-2 text-orange-400">
                          <Brain size={16} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Decision Tree</span>
                        </div>
                        <div className="space-y-2">
                          {msg.decisionTree.paths.map((path, i) => (
                            <div key={i} className="bg-black/20 rounded-xl p-3 border border-white/5">
                              <p className="text-[11px] font-bold text-orange-300 uppercase mb-1">{path.label}</p>
                              <p className="text-xs opacity-80">{path.outcome}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="absolute -bottom-3 left-2 flex gap-1 z-10">
                        {msg.reactions.map((emoji, i) => (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            key={i} 
                            className="text-[10px] bg-white/20 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-white/20 shadow-sm"
                          >
                            {emoji}
                          </motion.span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {likedMessages.has(msg.id) && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow-md border border-gray-100"
                    >
                      <Heart size={10} className="fill-red-500 text-red-500" />
                    </motion.div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] text-white/20 font-medium">
                  {format(msg.timestamp, 'h:mm a')}
                </span>
                <button onClick={() => toggleLike(msg.id)} className="text-white/20 hover:text-red-500 transition-colors">
                  <Heart size={12} className={likedMessages.has(msg.id) ? "fill-red-500 text-red-500" : ""} />
                </button>
                <div className="relative">
                  <button 
                    onClick={() => setActiveReactionId(activeReactionId === msg.id ? null : msg.id)}
                    className="text-white/20 hover:text-white transition-colors"
                  >
                    <ThumbsUp size={12} />
                  </button>
                  <AnimatePresence>
                    {activeReactionId === msg.id && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.8 }}
                        className="absolute bottom-full left-0 mb-2 p-1 glass border border-white/10 rounded-full flex gap-1 z-50 shadow-xl"
                      >
                        {COMMON_EMOJIS.map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(msg.id, emoji)}
                            className="hover:bg-white/10 p-1 rounded-full transition-colors text-sm hover:scale-125 active:scale-90"
                          >
                            {emoji}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button className="text-white/20 hover:text-white transition-colors">
                  <MoreHorizontal size={12} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-end gap-2 mr-auto max-w-[80%]"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-orange-500 to-pink-500 flex items-center justify-center text-white shrink-0 mb-1 overflow-hidden border border-white/20">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Future Self" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <Sparkles size={14} />
              )}
            </div>
            <div className="px-4 py-3 rounded-[22px] rounded-bl-sm bg-white/10 border border-white/5">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {QUICK_ACTIONS.map(action => (
            <button
              key={action}
              onClick={() => {
                setInput(action);
                // Trigger send manually or just set input
              }}
              className="whitespace-nowrap px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:bg-white/10 hover:text-white transition-all"
            >
              {action}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <ModeSelector currentMode={currentMode} onModeChange={setCurrentMode} />
          
          <form 
            onSubmit={handleSend}
            className="relative flex items-center gap-2 bg-white/5 border border-white/10 rounded-[26px] p-1 pr-2"
          >
            <div className="flex items-center gap-1 pl-2">
              <button type="button" className="p-2 text-white/40 hover:text-white transition-colors">
                <Camera size={20} />
              </button>
            </div>
            <input
              type="text"
              placeholder="Message..."
              className="flex-1 bg-transparent py-3 text-[15px] focus:outline-none placeholder:text-white/20"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            {input.trim() ? (
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 text-blue-500 font-bold text-[15px] hover:text-blue-400 transition-all disabled:opacity-50"
              >
                Send
              </button>
            ) : (
              <div className="flex items-center gap-2 pr-2">
                <button type="button" className="p-2 text-white/40 hover:text-white transition-colors">
                  <Mic size={20} />
                </button>
                <button type="button" className="p-2 text-white/40 hover:text-white transition-colors">
                  <ImageIcon size={20} />
                </button>
                <div className="relative">
                  <button 
                    type="button" 
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className={cn("p-2 transition-colors", showEmojiPicker ? "text-orange-500" : "text-white/40 hover:text-white")}
                  >
                    <Smile size={20} />
                  </button>
                  {showEmojiPicker && (
                    <div className="absolute bottom-full right-0 mb-2 p-2 glass border border-white/10 rounded-2xl grid grid-cols-5 gap-1 z-50">
                      {COMMON_EMOJIS.map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setInput(prev => prev + emoji);
                            setShowEmojiPicker(false);
                          }}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-lg"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
