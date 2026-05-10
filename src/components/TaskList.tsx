import { useEffect, useState, useMemo } from 'react';
import { 
  format, 
  addDays, 
  subDays, 
  eachDayOfInterval, 
  isSameDay, 
  isToday as isDateToday,
  startOfDay,
  endOfDay
} from 'date-fns';
import { Task } from '../types';
import { TaskItem } from './TaskItem';
import { FocusTimer } from './FocusTimer';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  Sparkles, 
  Loader2, 
  ListTodo, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  SortDesc,
  Bell,
  Plus
} from 'lucide-react';
import { cn } from '../lib/utils';
import { TaskForm } from './TaskForm';
import { apiService } from '../lib/apiService';

interface TaskListProps {
  userId: string;
  searchQuery: string;
  theme: 'dark' | 'light';
  setIsFocusTimerOpen: (open: boolean) => void;
}

export function TaskList({ userId, searchQuery, theme, setIsFocusTimerOpen }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMercyRunning, setIsMercyRunning] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filterCategory, setFilterCategory] = useState<'all' | 'work' | 'school' | 'personal'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'time' | 'category'>('priority');
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      const data = await apiService.getTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [userId]);

  useEffect(() => {
    const handleUpdate = () => fetchTasks();
    window.addEventListener('task-updated', handleUpdate);
    return () => window.removeEventListener('task-updated', handleUpdate);
  }, []);

  const dateRange = useMemo(() => {
    return eachDayOfInterval({
      start: subDays(selectedDate, 15),
      end: addDays(selectedDate, 15)
    });
  }, [selectedDate]);

  const filteredTasks = useMemo(() => {
    let result = tasks.filter(task => {
      const taskDate = task.dueDate.toDate();
      const isCorrectDate = isSameDay(taskDate, selectedDate);
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           task.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
      return isCorrectDate && matchesSearch && matchesCategory;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'priority') {
        const pMap = { chaos: 3, vibe: 2, chill: 1 };
        return pMap[b.priority] - pMap[a.priority];
      }
      if (sortBy === 'time') {
        return a.dueDate.toDate().getTime() - b.dueDate.toDate().getTime();
      }
      if (sortBy === 'category') {
        return a.category.localeCompare(b.category);
      }
      return 0;
    });

    return result;
  }, [tasks, selectedDate, searchQuery, filterCategory, sortBy]);

  const stats = useMemo(() => {
    const dayTasks = tasks.filter(t => isSameDay(t.dueDate.toDate(), selectedDate));
    return {
      total: dayTasks.length,
      done: dayTasks.filter(t => t.completed).length,
      left: dayTasks.filter(t => !t.completed).length
    };
  }, [tasks, selectedDate]);

  const hasOverdue = tasks.some(t => !t.completed && t.dueDate.toDate() < startOfDay(new Date()));

  const applyMercy = async () => {
    setIsMercyRunning(true);
    const overdueTasks = tasks.filter(t => !t.completed && t.dueDate.toDate() < startOfDay(new Date()));
    try {
      await Promise.all(overdueTasks.map(t => 
        apiService.updateTask(t.id, { 
          dueDate: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
          status: 'todo'
        })
      ));
      await fetchTasks();
    } catch (error) {
      console.error(error);
    } finally {
      setIsMercyRunning(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24">
      <Loader2 className="w-10 h-10 animate-spin text-indigo-500/50" />
      <span className="text-xs font-medium opacity-30 mt-4 tracking-tight">Syncing your schedule...</span>
    </div>
  );

  return (
    <div className="space-y-10 pb-32">
      {/* Date Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">
            {isDateToday(selectedDate) ? "Today's Tasks" : format(selectedDate, "MMM d")}
          </h2>
          <p className={cn("text-[10px] font-black uppercase tracking-[0.3em] mt-1", theme === 'dark' ? 'opacity-40' : 'opacity-60')}>{format(selectedDate, "EEEE, yyyy")}</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsFocusTimerOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 grad-purple-pink text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 hover:rotate-1 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Focus Mode
          </button>
          <button 
            onClick={() => setIsTaskFormOpen(true)}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all",
              theme === 'dark' ? "bg-white/10 text-white border border-white/10" : "bg-white text-purple-600 border border-purple-100"
            )}
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isTaskFormOpen && (
          <TaskForm 
            userId={userId} 
            onClose={() => { setIsTaskFormOpen(false); fetchTasks(); }} 
            theme={theme}
          />
        )}
      </AnimatePresence>

      {/* Date Strip */}
      <div className="relative group">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 -mx-2 px-2">
          {dateRange.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isToday = isDateToday(date);
            return (
              <button
                key={date.toString()}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[64px] h-20 rounded-3xl transition-all border",
                  isSelected 
                    ? "grad-purple-pink text-white border-transparent shadow-[0_8px_20px_rgba(124,58,237,0.3)] scale-110 z-10"
                    : (theme === 'dark' ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-purple-50 hover:bg-purple-50"),
                  isToday && !isSelected && "border-pink-500/50"
                )}
              >
                <span className={cn("text-[9px] font-black uppercase tracking-widest", isSelected ? 'opacity-80' : 'opacity-40')}>{format(date, 'EEE')}</span>
                <span className="text-xl font-black tracking-tighter mt-1">{format(date, 'd')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overdue Banner */}
      {hasOverdue && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 border",
            theme === 'dark' ? "bg-indigo-500/5 border-indigo-500/10" : "bg-indigo-50 border-indigo-100"
          )}
        >
          <div className="flex items-center gap-4">
            <ShieldAlert className="w-5 h-5 text-indigo-500" />
            <p className="text-sm font-medium">Overdue tasks detected. Move them to tomorrow?</p>
          </div>
          <button 
            disabled={isMercyRunning}
            onClick={applyMercy}
            className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            {isMercyRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            Reschedule
          </button>
        </motion.div>
      )}

      {/* Stats Pills */}
      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
        <StatPill label="Total" count={stats.total} theme={theme} />
        <StatPill label="Done" count={stats.done} color="text-emerald-500" theme={theme} />
        <StatPill label="Left" count={stats.left} color="text-pink-500" theme={theme} />
      </div>

      {/* Filters & Sorting */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-current/5 w-full sm:w-auto border border-current/[0.05]">
          {['all', 'work', 'school', 'personal'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat as any)}
              className={cn(
                "flex-1 sm:flex-none px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all",
                filterCategory === cat 
                  ? "grad-purple-pink text-white shadow-lg shadow-purple-500/20"
                  : "opacity-40 hover:opacity-100 hover:bg-current/10"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-40">
            <SortDesc className="w-4 h-4" />
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent border-none focus:ring-0 cursor-pointer p-0 appearance-none"
            >
              <option value="priority">Priority</option>
              <option value="time">Time</option>
              <option value="category">Category</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-6">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-20">
            <ListTodo className="w-16 h-16 mb-4" />
            <p className="text-lg font-medium">No tasks for this day</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <TaskItem 
                    task={task}
                    theme={theme}
                    onToggle={async () => {
                      try {
                        await apiService.updateTask(task.id, {
                          status: task.completed ? 'todo' : 'completed'
                        });
                        await fetchTasks();
                      } catch (error) {
                        console.error(error);
                      }
                    }}
                    onDelete={async () => {
                      if (confirm("Delete this task?")) {
                        try {
                          await apiService.deleteTask(task.id);
                          await fetchTasks();
                        } catch (error) {
                          console.error(error);
                        }
                      }
                    }}
                    onFocus={() => setActiveFocusTask(task)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Focus Timer Popup */}
      <AnimatePresence>
        {activeFocusTask && (
          <FocusTimer 
            task={activeFocusTask}
            onClose={() => setActiveFocusTask(null)}
            theme={theme}
            userId={userId}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StatPill({ label, count, color, theme }: { label: string, count: number, color?: string, theme: string }) {
  return (
    <div className={cn(
      "flex items-center gap-3 px-5 py-2.5 rounded-full border shadow-sm",
      theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-white border-black/5"
    )}>
      <span className={cn("text-[10px] font-bold uppercase tracking-widest", theme === 'dark' ? 'opacity-40' : 'opacity-70')}>{label}</span>
      <span className={cn("text-sm font-bold", color || (theme === 'dark' ? "opacity-100" : "opacity-90"))}>{count}</span>
    </div>
  );
}

