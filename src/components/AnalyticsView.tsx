import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  ChevronLeft, 
  ChevronRight, 
  TrendingUp, 
  CheckCircle2, 
  Activity, 
  BarChart2,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameDay, 
  addWeeks, 
  subWeeks,
  isToday 
} from 'date-fns';
import { cn } from '../lib/utils';
import { apiService } from '../lib/apiService';

interface AnalyticsViewProps {
  userId: string;
  theme: 'dark' | 'light';
}

export function AnalyticsView({ userId, theme }: AnalyticsViewProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  useEffect(() => {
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
    fetchTasks();
  }, [userId]);

  const weekDays = eachDayOfInterval({
    start: currentWeekStart,
    end: endOfWeek(currentWeekStart, { weekStartsOn: 1 }),
  });

  const chartData = weekDays.map(day => {
    const dayTasks = tasks.filter(t => t.completed && t.updatedAt && isSameDay(t.updatedAt.toDate(), day));
    return {
      name: format(day, 'EEE'),
      fullDate: format(day, 'MMM d'),
      count: dayTasks.length,
      isToday: isToday(day)
    };
  });

  const completedThisWeek = tasks.filter(t => 
    t.completed && t.updatedAt && 
    t.updatedAt.toDate() >= currentWeekStart && 
    t.updatedAt.toDate() <= endOfWeek(currentWeekStart, { weekStartsOn: 1 })
  ).length;

  const previousWeekStart = subWeeks(currentWeekStart, 1);
  const completedLastWeek = tasks.filter(t => 
    t.completed && t.updatedAt && 
    t.updatedAt.toDate() >= previousWeekStart && 
    t.updatedAt.toDate() < currentWeekStart
  ).length;

  const totalTasks = tasks.length;
  const totalCompleted = tasks.filter(t => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;
  
  const activeDays = new Set(tasks.filter(t => t.completed && t.updatedAt).map(t => format(t.updatedAt.toDate(), 'yyyy-MM-dd'))).size;
  const avgDailyRate = activeDays > 0 ? Math.round(totalCompleted / activeDays) : 0;

  const peakDayEntry = chartData.reduce((prev, current) => (prev.count > current.count) ? prev : current);
  const peakDay = peakDayEntry.count > 0 ? format(parseDateFromName(peakDayEntry.name), 'EEEE') : 'N/A';

  function parseDateFromName(name: string) {
    const day = weekDays.find(d => format(d, 'EEE') === name);
    return day || new Date();
  }

  const workTasks = tasks.filter(t => t.category === 'work');
  const schoolTasks = tasks.filter(t => t.category === 'school');
  
  const workCompletion = workTasks.length > 0 ? Math.round((workTasks.filter(t => t.completed).length / workTasks.length) * 100) : 0;
  const schoolCompletion = schoolTasks.length > 0 ? Math.round((schoolTasks.filter(t => t.completed).length / schoolTasks.length) * 100) : 0;

  if (loading) return null;

  return (
    <div className="space-y-10 pb-20">
      {/* Header & Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Progress</h2>
          <p className="text-sm opacity-40 font-medium mt-1">
            {format(currentWeekStart, 'MMM d')} - {format(endOfWeek(currentWeekStart, { weekStartsOn: 1 }), 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
              theme === 'dark' ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-black/5 border-black/5 hover:bg-black/10"
            )}
          >
            Today
          </button>
          <div className={cn("flex items-center gap-1 p-1 rounded-xl border", theme === 'dark' ? "bg-white/5 border-white/5" : "bg-black/5 border-black/5")}>
            <button onClick={() => setCurrentWeekStart(subWeeks(currentWeekStart, 1))} className="p-1.5 hover:bg-current/10 rounded-lg">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))} className="p-1.5 hover:bg-current/10 rounded-lg">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="This Week" 
          value={completedThisWeek.toString()} 
          subValue={completedThisWeek >= completedLastWeek ? `+${completedThisWeek - completedLastWeek} vs last week` : `-${completedLastWeek - completedThisWeek} vs last week`}
          icon={<CheckCircle2 className="w-5 h-5 text-indigo-500" />}
          theme={theme}
        />
        <StatCard 
          label="Completion" 
          value={`${completionRate}%`} 
          subValue={`${totalCompleted} total tasks done`}
          icon={<Activity className="w-5 h-5 text-emerald-500" />}
          theme={theme}
        />
        <StatCard 
          label="Avg Daily Rate" 
          value={avgDailyRate.toString()} 
          subValue="Tasks per active day"
          icon={<TrendingUp className="w-5 h-5 text-indigo-500" />}
          theme={theme}
        />
        <StatCard 
          label="Peak Day" 
          value={peakDay} 
          subValue={peakDayEntry.count > 0 ? `${peakDayEntry.count} tasks completed` : "No activity"}
          icon={<Calendar className="w-5 h-5 text-pink-500" />}
          theme={theme}
        />
      </div>

      {/* Main Chart */}
      <div className={cn(
        "p-10 rounded-[2.5rem] border",
        theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
      )}>
        <div className="flex items-center justify-between mb-10">
          <h3 className="text-xl font-bold tracking-tight">Daily Completions</h3>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">← swipe to navigate weeks</p>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%" minHeight={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.4, fontWeight: 600 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.4, fontWeight: 600 }}
              />
              <Tooltip 
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', radius: 12 }}
                contentStyle={{ 
                  backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff', 
                  borderRadius: '20px', 
                  border: 'none',
                  boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                  padding: '12px 16px'
                }}
                itemStyle={{ color: '#6366f1', fontWeight: 700 }}
              />
              <Bar dataKey="count" radius={[10, 10, 10, 10]} barSize={40}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.isToday ? '#6366f1' : (entry.count > 0 ? '#6366f1' : 'currentColor')}
                    fillOpacity={entry.isToday ? 1 : (entry.count > 0 ? 0.6 : 0.05)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <CategoryCard 
          label="Work" 
          percentage={workCompletion} 
          color="bg-indigo-500" 
          theme={theme} 
        />
        <CategoryCard 
          label="School" 
          percentage={schoolCompletion} 
          color="bg-pink-500" 
          theme={theme} 
        />
      </div>

      {totalTasks === 0 && (
        <div className="flex flex-col items-center justify-center py-20 opacity-20">
          <BarChart2 className="w-16 h-16 mb-4" />
          <p className="text-lg font-medium">Nothing to show yet</p>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, subValue, icon, theme }: { label: string, value: string, subValue: string, icon: React.ReactNode, theme: string }) {
  return (
    <div className={cn(
      "p-7 rounded-[2rem] border transition-all hover:scale-[1.02]",
      theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
    )}>
      <div className="w-10 h-10 rounded-xl bg-current/5 flex items-center justify-center mb-5">
        {icon}
      </div>
      <p className="text-xs font-bold opacity-40 uppercase tracking-widest">{label}</p>
      <h3 className="text-3xl font-bold tracking-tight mt-1">{value}</h3>
      <p className="text-[11px] font-medium opacity-30 mt-2">{subValue}</p>
    </div>
  );
}

function CategoryCard({ label, percentage, color, theme }: { label: string, percentage: number, color: string, theme: string }) {
  return (
    <div className={cn(
      "p-7 rounded-[2rem] border",
      theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
    )}>
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-bold text-lg">{label}</h4>
        <span className="text-sm font-bold opacity-40">{percentage}%</span>
      </div>
      <div className="h-2 w-full bg-current/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
    </div>
  );
}
