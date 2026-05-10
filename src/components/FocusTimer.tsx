import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  Plus, 
  CheckCircle2, 
  ChevronDown,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Task } from '../types';
import { apiService } from '../lib/apiService';

interface FocusTimerProps {
  task: Task | null;
  onClose: () => void;
  theme: 'dark' | 'light';
  userId: string;
}

export function FocusTimer({ task: initialTask, onClose, theme, userId }: FocusTimerProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(initialTask);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [duration, setDuration] = useState(25); // Minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [isSelectingTask, setIsSelectingTask] = useState(false);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!initialTask) {
      const fetchTasks = async () => {
        try {
          const allTasks = await apiService.getTasks();
          setTasks(allTasks.filter((t: Task) => !t.completed));
        } catch (err) {
          console.error(err);
        }
      };
      fetchTasks();
    }
  }, [initialTask, userId]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsActive(false);
    
    // Play sound and check permissions
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      await audio.play();
    } catch (err) {
      setShowPermissionPrompt(true);
    }

    if (!isBreak) {
      setSessionsCompleted(prev => prev + 1);
      if (selectedTask) {
        try {
          await apiService.updateTask(selectedTask.id, {
            focusSessions: (selectedTask.focusSessions || 0) + 1,
            totalFocusTime: (selectedTask.totalFocusTime || 0) + duration
          });
        } catch (error) {
          console.error(error);
        }
      }
      setIsBreak(true);
      setTimeLeft(5 * 60);
    } else {
      setIsBreak(false);
      setTimeLeft(duration * 60);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(isBreak ? 5 * 60 : duration * 60);
  };

  const addFiveMinutes = () => setTimeLeft(prev => prev + 5 * 60);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={cn(
          "w-full max-w-md rounded-[3rem] border shadow-2xl p-10 relative overflow-hidden",
          isDark ? "bg-[#1A0F2E] border-white/5" : "bg-white border-black/5"
        )}
      >
        <div className="absolute top-0 left-0 w-full h-1">
          <motion.div 
            className="h-full bg-pink-500"
            initial={{ width: '0%' }}
            animate={{ width: `${(timeLeft / (isBreak ? 5 * 60 : duration * 60)) * 100}%` }}
          />
        </div>

        <button onClick={onClose} className="absolute top-8 right-8 p-3 hover:bg-current/10 rounded-2xl transition-all opacity-40">
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className={cn(
              "inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4",
              isBreak ? "bg-emerald-500/10 text-emerald-500" : "bg-pink-500/10 text-pink-500"
            )}>
              {isBreak ? "Break Phase" : "Focus Phase"}
            </div>
            
            <div className="relative inline-block">
              <h3 className={cn(
                "text-8xl font-black tracking-tighter tabular-nums",
                isActive && !isBreak && "animate-pulse"
              )}>
                {formatTime(timeLeft)}
              </h3>
            </div>
          </div>

          <div className="space-y-6">
            {!isActive && !isBreak && (
              <div className="space-y-4">
                {/* Duration Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest opacity-40">
                    <p>Session Duration</p>
                    <span className="text-sm font-bold text-pink-500 normal-case">{duration}m</span>
                  </div>
                  <input 
                    type="range" 
                    min="5" 
                    max="60" 
                    step="5"
                    value={duration}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setDuration(val);
                      setTimeLeft(val * 60);
                    }}
                    className="w-full h-1.5 bg-current/10 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
                  />
                </div>

                {/* Task Selection */}
                <div className="relative">
                  <button 
                    onClick={() => setIsSelectingTask(!isSelectingTask)}
                    className={cn(
                      "w-full flex items-center justify-between p-4 rounded-[1.5rem] border transition-all",
                      isDark ? "bg-white/5 border-white/5" : "bg-black/5 border-black/5"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className={cn("w-4 h-4", selectedTask ? "text-pink-500" : "opacity-20")} />
                      <span className="text-xs font-bold truncate">
                        {selectedTask ? selectedTask.title : "Select a task..."}
                      </span>
                    </div>
                    <ChevronDown className="w-4 h-4 opacity-40" />
                  </button>

                  <AnimatePresence>
                    {isSelectingTask && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className={cn(
                          "absolute top-full left-0 w-full mt-2 rounded-[1.5rem] border shadow-2xl overflow-hidden z-20",
                          isDark ? "bg-[#2D1B4E] border-white/10" : "bg-white border-black/10"
                        )}
                      >
                        <div className="max-h-48 overflow-y-auto">
                          {tasks.map(t => (
                            <button
                              key={t.id}
                              onClick={() => { setSelectedTask(t); setIsSelectingTask(false); }}
                              className="w-full p-4 text-left hover:bg-current/5 transition-all text-xs font-bold border-b border-current/5 last:border-0"
                            >
                              {t.title}
                            </button>
                          ))}
                          {tasks.length === 0 && (
                            <div className="p-4 text-xs opacity-40 italic text-center">No active tasks found.</div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-center gap-6 py-4">
              <button 
                onClick={resetTimer}
                className="p-4 rounded-[1.5rem] bg-current/5 hover:bg-current/10 transition-all group"
                title="Reset Timer"
              >
                <RotateCcw className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:rotate-[-45deg] transition-all" />
              </button>
              
              <button 
                onClick={toggleTimer}
                className={cn(
                  "w-24 h-24 rounded-[3rem] flex items-center justify-center transition-all shadow-2xl transform active:scale-95",
                  isActive ? "bg-amber-500 shadow-amber-500/20" : "bg-pink-500 shadow-pink-500/20"
                )}
              >
                {isActive ? <Pause className="w-10 h-10 text-white" /> : <Play className="w-10 h-10 text-white ml-1" />}
              </button>

              <button 
                onClick={addFiveMinutes}
                className="p-4 rounded-[1.5rem] bg-current/5 hover:bg-current/10 transition-all group"
                title="Add 5 Mins"
              >
                <Plus className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all" />
              </button>
            </div>

            {isActive && (
              <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] opacity-30">
                Focus timer active...
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {/* JIT Permission Prompt */}
      <AnimatePresence>
        {showPermissionPrompt && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 w-80 p-6 bg-pink-500 text-white rounded-3xl shadow-2xl z-[400]"
          >
            <div className="flex items-center gap-3 mb-3">
              <Volume2 className="w-6 h-6" />
              <h4 className="font-bold">Timer Alert</h4>
            </div>
            <p className="text-xs font-semibold opacity-90 leading-relaxed mb-4">
              Please click below to enable audio for timer notifications.
            </p>
            <button 
              onClick={() => {
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                audio.play();
                setShowPermissionPrompt(false);
              }}
              className="w-full py-3 bg-white text-pink-500 rounded-xl text-xs font-black uppercase tracking-widest"
            >
              Enable Audio
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
