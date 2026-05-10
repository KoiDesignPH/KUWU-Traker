import { Task } from '../types';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Calendar, 
  Play,
  CheckCircle
} from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { motion } from 'motion/react';
import { apiService } from '../lib/apiService';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onFocus?: () => void;
  theme: 'dark' | 'light';
}

export function TaskItem({ task, onToggle, onDelete, onFocus, theme }: TaskItemProps) {
  const isDark = theme === 'dark';

  const toggleSubtask = async (subId: string) => {
    const updatedSubtasks = task.subtasks?.map(s => 
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    try {
      await apiService.updateTask(task.id, {
        subtasks: updatedSubtasks
      });
      // Component might need a way to refresh or parent handles it via onToggle
      // For now, assume state update comes from parent if we had a full refresh loop,
      // but since it's a local update, it might need higher level integration.
      // However, the dashboard and lists usually refresh from API.
      window.dispatchEvent(new CustomEvent('task-updated'));
    } catch (error) {
      console.error(error);
    }
  };

  const priorityStyles = {
    chaos: {
      card: isDark ? "bg-[#9333EA]/5 border-[#9333EA]/20" : "bg-purple-50 border-purple-100 shadow-[4px_4px_0px_0px_rgba(147,51,234,0.1)]",
      tag: "bg-[#9333EA] text-white",
      icon: "text-[#9333EA]"
    },
    vibe: {
      card: isDark ? "bg-[#EC4899]/5 border-[#EC4899]/20" : "bg-pink-50 border-pink-100 shadow-[4px_4px_0px_0px_rgba(236,72,153,0.1)]",
      tag: "bg-[#EC4899] text-white",
      icon: "text-[#EC4899]"
    },
    chill: {
      card: isDark ? "bg-[#7C3AED]/5 border-[#7C3AED]/20" : "bg-indigo-50 border-indigo-100 shadow-[4px_4px_0px_0px_rgba(124,58,237,0.1)]",
      tag: "grad-purple-pink text-white",
      icon: "text-[#7C3AED]"
    }
  };

  const categoryColors = {
    work: 'bg-purple-600',
    school: 'bg-pink-500',
    personal: 'bg-violet-500'
  };

  const style: any = task.isMercy 
    ? { 
        card: isDark ? "bg-indigo-500/10 border-indigo-500/20" : "bg-indigo-50 border-indigo-100",
        tag: "bg-indigo-600 text-white",
        title: isDark ? "text-indigo-200" : "text-indigo-600"
      } 
    : priorityStyles[task.priority];

  const subtasksCompleted = task.subtasks?.filter(s => s.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  const priorityLabels = {
    chaos: 'Urgent',
    vibe: 'Normal',
    chill: 'Low'
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group relative glass rounded-[1.5rem] overflow-hidden transition-all duration-500 border",
        style.card,
        task.completed && "opacity-40 grayscale pointer-events-none"
      )}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggle(); }}
            className={cn(
              "shrink-0 mt-1 transition-all duration-300 hover:scale-110 active:scale-95",
              task.completed ? "text-indigo-500" : (isDark ? "text-white/10 hover:text-white/30" : "text-black/10 hover:text-black/30")
            )}
          >
            {task.completed ? (
              <CheckCircle2 className="w-6 h-6 shadow-lg shadow-indigo-500/20" />
            ) : (
              <Circle className="w-6 h-6 stroke-[2]" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <h4 className={cn(
              "text-lg font-bold tracking-tight leading-tight transition-all",
              task.completed ? "line-through opacity-50 font-medium" : (isDark ? "text-white" : "text-slate-900"),
              task.isMercy && style.title
            )}>
              {task.title}
            </h4>
            {task.description && (
              <p className={cn(
                "text-sm font-medium leading-relaxed mt-2 line-clamp-2",
                isDark ? "text-white/40" : "text-slate-600"
              )}>
                {task.description}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all">
            <button 
              onClick={(e) => { e.stopPropagation(); onFocus?.(); }}
              className={cn(
                "p-2 rounded-xl transition-all",
                isDark ? "text-white/40 bg-white/5 hover:text-indigo-400 hover:bg-white/10" : "text-black/40 bg-black/5 hover:text-indigo-600 hover:bg-black/10"
              )}
            >
              <Play className="w-4 h-4" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className={cn(
                "p-2 rounded-xl transition-all",
                isDark ? "text-white/40 bg-white/5 hover:text-rose-500 hover:bg-rose-500/10" : "text-black/40 bg-black/5 hover:text-rose-600 hover:bg-rose-50"
              )}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subtasks View */}
        {totalSubtasks > 0 && (
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest opacity-30 mb-2">
              <span>Subtasks</span>
              <span>{subtasksCompleted}/{totalSubtasks}</span>
            </div>
            {task.subtasks?.map(sub => (
              <button
                key={sub.id}
                onClick={(e) => { e.stopPropagation(); toggleSubtask(sub.id); }}
                className={cn(
                  "w-full flex items-center gap-3 p-2 rounded-xl transition-all text-left",
                  isDark ? "hover:bg-white/5" : "hover:bg-black/5"
                )}
              >
                {sub.completed ? (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Circle className="w-3.5 h-3.5 opacity-20" />
                )}
                <span className={cn(
                  "text-xs font-medium truncate",
                  sub.completed && "line-through opacity-40"
                )}>{sub.text}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className={cn(
            "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm",
            task.isMercy ? style.tag : priorityStyles[task.priority].tag
          )}>
            {task.isMercy ? 'Delayed' : priorityLabels[task.priority]}
          </div>
          
          <div className={cn("flex items-center gap-2 text-[11px] font-medium", isDark ? "opacity-40" : "opacity-70")}>
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(task.dueDate)}</span>
          </div>

          <div className={cn(
            "ml-auto flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter",
            isDark ? "bg-white/5" : "bg-black/5"
          )}>
             <div className={cn("w-1.5 h-1.5 rounded-full", categoryColors[task.category])} />
             <span>{task.category}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
