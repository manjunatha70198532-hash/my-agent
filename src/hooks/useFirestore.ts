import { useState, useEffect } from "react";
import { UserProfile, Message, Goal, Habit, Task } from "../types";

function loadKey<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveKey<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function uid_key(uid: string, suffix: string) {
  return `fs_${uid}_${suffix}`;
}

export function useFirestore(uid: string | undefined) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }
    setProfile(loadKey<UserProfile | null>(uid_key(uid, "profile"), null));
    setMessages(loadKey<Message[]>(uid_key(uid, "messages"), []));
    setGoals(loadKey<Goal[]>(uid_key(uid, "goals"), []));
    setHabits(loadKey<Habit[]>(uid_key(uid, "habits"), []));
    setTasks(loadKey<Task[]>(uid_key(uid, "tasks"), []));
    setLoading(false);
  }, [uid]);

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!uid) return;
    setProfile(prev => {
      const updated = { ...prev, ...data } as UserProfile;
      saveKey(uid_key(uid, "profile"), updated);
      return updated;
    });
  };

  const addMessage = async (msg: Omit<Message, "id">) => {
    if (!uid) return;
    const newMsg: Message = { ...msg, id: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}` };
    setMessages(prev => {
      const updated = [...prev, newMsg];
      saveKey(uid_key(uid, "messages"), updated);
      return updated;
    });
  };

  const updateMessage = async (id: string, data: Partial<Message>) => {
    if (!uid) return;
    setMessages(prev => {
      const updated = prev.map(m => m.id === id ? { ...m, ...data } : m);
      saveKey(uid_key(uid, "messages"), updated);
      return updated;
    });
  };

  const addGoal = async (goal: Omit<Goal, "id">) => {
    if (!uid) return;
    const newGoal: Goal = { ...goal, id: `goal_${Date.now()}` };
    setGoals(prev => {
      const updated = [...prev, newGoal];
      saveKey(uid_key(uid, "goals"), updated);
      return updated;
    });
  };

  const updateGoal = async (id: string, data: Partial<Goal>) => {
    if (!uid) return;
    setGoals(prev => {
      const updated = prev.map(g => g.id === id ? { ...g, ...data } : g);
      saveKey(uid_key(uid, "goals"), updated);
      return updated;
    });
  };

  const addHabit = async (habit: Omit<Habit, "id">) => {
    if (!uid) return;
    const newHabit: Habit = { ...habit, id: `habit_${Date.now()}` };
    setHabits(prev => {
      const updated = [...prev, newHabit];
      saveKey(uid_key(uid, "habits"), updated);
      return updated;
    });
  };

  const updateHabit = async (id: string, data: Partial<Habit>) => {
    if (!uid) return;
    setHabits(prev => {
      const updated = prev.map(h => h.id === id ? { ...h, ...data } : h);
      saveKey(uid_key(uid, "habits"), updated);
      return updated;
    });
  };

  return {
    profile, messages, goals, habits, tasks, loading,
    updateProfile, addMessage, updateMessage, addGoal, updateGoal, addHabit, updateHabit
  };
}
