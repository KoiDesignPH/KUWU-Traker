import { useState } from 'react';
import { Category, Priority } from '../types';
import { X, Calendar, Tag, Type, AlertCircle, Loader2, Sparkles, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { apiService } from '../lib/apiService';

interface TaskFormProps {
  userId: string;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export function TaskForm({ userId, onClose, theme }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('personal');
  const [priority, setPriority] = useState<Priority>('vibe');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  const [subtasks, setSubtasks] = useState<{ id: string, text: string, completed: boolean }[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [loading, setLoading] = useState(false);

  const addSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks([...subtasks, { id: Math.random().toString(36).substr(2, 9), text: newSubtask, completed: false }]);
      setNewSubtask('');
    }
  };

  const removeSubtask = (id: string) => {
    setSubtasks(subtasks.filter(s => s.id !== id));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const taskId = Math.random().toString(36).substr(2, 9);
      await apiService.createTask({
        id: taskId,
        title,
        description,
        category,
        priority,
        dueDate,
        subtasks,
        recurring,
        userId
      });
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        className={cn(
          "relative w-full max-w-lg rounded-[2.5rem] overflow-hidden transition-all shadow-2xl flex flex-col max-h-[90vh]",
          isDark ? "glass border-white/5 bg-black/40" : "bg-white/95 border-black/5 shadow-2xl"
        )}
      >
        <div className="p-10 overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className={cn("text-2xl font-bold tracking-tight leading-none", isDark ? "text-white" : "text-black")}>New Task</h3>
                <p className="text-xs font-medium opacity-40 mt-1.5">Focus on what matters today</p>
              </div>
            </div>
            <button onClick={onClose} className={cn("p-2 rounded-xl transition-all", isDark ? "hover:bg-white/5 text-white/40 hover:text-white" : "hover:bg-black/5 text-black/40 hover:text-black")}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div className="relative">
                <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Task Name</label>
                <div className="group relative">
                  <Type className={cn("absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors", isDark ? "text-white/20 group-focus-within:text-indigo-400" : "text-black/20 group-focus-within:text-indigo-600")} />
                  <input 
                    required
                    type="text" 
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={cn(
                      "w-full border rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all font-semibold text-sm",
                      isDark 
                        ? "bg-white/5 border-white/5 focus:bg-white/10 text-white placeholder:text-white/20" 
                        : "bg-black/5 border-black/5 focus:bg-white text-black placeholder:text-black/30"
                    )}
                  />
                </div>
              </div>

              <div className="relative">
                <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Description</label>
                <textarea 
                  rows={2}
                  placeholder="Optional details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={cn(
                    "w-full border rounded-2xl py-3.5 px-5 outline-none transition-all font-medium text-xs resize-none",
                    isDark 
                      ? "bg-white/5 border-white/5 focus:bg-white/10 text-white placeholder:text-white/20" 
                      : "bg-black/5 border-black/5 focus:bg-white text-black placeholder:text-black/30"
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Category</label>
                  <div className="relative">
                    <Tag className={cn("absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4", isDark ? "text-white/20" : "text-black/20")} />
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className={cn(
                        "w-full border rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all font-bold text-xs appearance-none",
                        isDark ? "bg-black/40 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                      )}
                    >
                      <option value="work">Work</option>
                      <option value="school">Education</option>
                      <option value="personal">Personal</option>
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Priority</label>
                  <div className="relative">
                    <AlertCircle className={cn("absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4", isDark ? "text-white/20" : "text-black/20")} />
                    <select 
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                      className={cn(
                        "w-full border rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all font-bold text-xs appearance-none",
                        isDark ? "bg-black/40 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                      )}
                    >
                      <option value="chaos">Urgent</option>
                      <option value="vibe">Medium</option>
                      <option value="chill">Low</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Due Date</label>
                  <div className="relative">
                    <Calendar className={cn("absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4", isDark ? "text-white/20" : "text-black/20")} />
                    <input 
                      type="date" 
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className={cn(
                        "w-full border rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all font-bold text-xs [color-scheme:dark]",
                        isDark ? "bg-white/5 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                      )}
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Recurring</label>
                  <select 
                    value={recurring}
                    onChange={(e) => setRecurring(e.target.value as any)}
                    className={cn(
                      "w-full border rounded-2xl py-3.5 px-4 outline-none transition-all font-bold text-xs appearance-none",
                      isDark ? "bg-black/40 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                    )}
                  >
                    <option value="none">None</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold opacity-30 ml-1">Subtasks</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Add a subtask..."
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSubtask())}
                    className={cn(
                      "flex-1 border rounded-xl py-2 px-4 outline-none transition-all font-medium text-xs",
                      isDark ? "bg-white/5 border-white/5 focus:bg-white/10" : "bg-black/5 border-black/5"
                    )}
                  />
                  <button 
                    type="button"
                    onClick={addSubtask}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      isDark ? "bg-white/10 hover:bg-white/20" : "bg-black/5 hover:bg-black/10"
                    )}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {subtasks.length > 0 && (
                  <div className="space-y-2 max-h-32 overflow-y-auto no-scrollbar">
                    {subtasks.map(sub => (
                      <div key={sub.id} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-current/5">
                        <div className="w-1.5 h-1.5 rounded-full bg-current/20" />
                        <span className="text-xs font-medium flex-1">{sub.text}</span>
                        <button onClick={() => removeSubtask(sub.id)} className="text-rose-500 opacity-40 hover:opacity-100">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button 
              disabled={loading}
              type="submit"
              className={cn(
                "w-full py-4 rounded-2xl font-bold text-sm transition-all shadow-xl flex items-center justify-center gap-3 mt-4",
                isDark 
                  ? "bg-white text-black hover:bg-white/90 shadow-white/5" 
                  : "bg-black text-white hover:bg-black/90 shadow-black/10"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating task...
                </>
              ) : (
                <>
                  Create Task
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
