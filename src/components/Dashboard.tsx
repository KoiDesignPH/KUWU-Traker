import { useState, useEffect, ReactNode } from 'react';
import { Task } from '../types';
import { TrendingUp, ListTodo, CheckCircle2, Clock, Zap, Activity, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { cn } from '../lib/utils';
import { apiService } from '../lib/apiService';

interface DashboardProps {
  userId: string;
  theme: 'dark' | 'light';
}

export function Dashboard({ userId, theme }: DashboardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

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

    const handleUpdate = () => fetchTasks();
    window.addEventListener('task-updated', handleUpdate);
    return () => window.removeEventListener('task-updated', handleUpdate);
  }, [userId]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const inProgressTasks = tasks.filter(t => !t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const categoryData = [
    { name: 'Work', total: tasks.filter(t => t.category === 'work').length, color: '#9333EA' },
    { name: 'School', total: tasks.filter(t => t.category === 'school').length, color: '#EC4899' },
    { name: 'Personal', total: tasks.filter(t => t.category === 'personal').length, color: '#7C3AED' },
  ];

  const priorityData = [
    { name: 'Urgent', value: tasks.filter(t => t.priority === 'chaos').length, color: '#9333EA' },
    { name: 'Normal', value: tasks.filter(t => t.priority === 'vibe').length, color: '#EC4899' },
    { name: 'Low', value: tasks.filter(t => t.priority === 'chill').length, color: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
  ];

  if (loading) return null;

  return (
    <div className="h-full flex flex-col space-y-4 py-4 animate-in fade-in slide-in-from-bottom-4 duration-700 max-h-screen overflow-hidden">
      
      {/* Top Header Section - Compact */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch shrink-0">
        <div className={cn(
          "glass flex-1 p-5 rounded-[2rem] flex items-center justify-between overflow-hidden relative group",
          theme === 'light' ? 'bg-white border-purple-100 shadow-sm' : ''
        )}>
          <div className="relative z-10">
            <h2 className="text-3xl font-black tracking-tighter uppercase italic leading-none mb-1">Success_Metrics</h2>
            <p className={cn("text-[10px] font-black uppercase tracking-[0.3em]", theme === 'dark' ? 'opacity-40' : 'opacity-60')}>Performance Overview</p>
          </div>
          <div className="flex gap-6 relative z-10">
            <div className="text-center">
              <p className="text-3xl font-black tracking-tighter leading-none">{completionRate}%</p>
              <p className="text-[8px] font-black uppercase tracking-widest opacity-40">Efficiency</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-black tracking-tighter leading-none">{totalTasks}</p>
              <p className="text-[8px] font-black uppercase tracking-widest opacity-40">Tasks</p>
            </div>
          </div>
          {/* Subtle Background Glow */}
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full group-hover:bg-pink-500/20 transition-colors duration-1000" />
        </div>

        <div className="flex gap-4 shrink-0">
          <CompactMetric 
            label="Load" 
            value="Stable" 
            icon={<Zap className="w-4 h-4 text-pink-500" />} 
            theme={theme} 
          />
          <CompactMetric 
            label="Pulse" 
            value="Active" 
            icon={<Activity className="w-4 h-4 text-violet-500" />} 
            theme={theme} 
          />
        </div>
      </div>

      {/* Main Grid - compressed to avoid scroll */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0 overflow-hidden">
        
        {/* Left Column: Visual Data */}
        <div className={cn(
          "glass rounded-[2rem] p-5 flex flex-col min-h-0",
          theme === 'light' ? 'bg-white border-purple-100 shadow-sm' : ''
        )}>
          <div className="flex items-center justify-between mb-4 shrink-0">
            <h3 className="font-black uppercase tracking-widest text-[10px] italic">Category_Distribution</h3>
            <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          </div>
          <div className="flex-1 min-h-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: theme === 'dark' ? 'rgba(255,255,255,0.4)' : '#7C3AED', fontWeight: 800 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: theme === 'dark' ? 'rgba(255,255,255,0.4)' : '#7C3AED', fontWeight: 800 }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(124,58,237,0.05)' }}
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#0A051A' : '#FFFFFF', 
                    borderRadius: '16px', 
                    border: '1px solid #7C3AED',
                    fontSize: '9px',
                    fontWeight: 'bold'
                  }}
                />
                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Middle Column: Priority Distribution */}
        <div className={cn(
          "glass rounded-[2rem] p-5 flex flex-col min-h-0",
          theme === 'light' ? 'bg-white border-purple-100 shadow-sm' : ''
        )}>
          <div className="flex items-center justify-between mb-4 shrink-0">
            <h3 className="font-black uppercase tracking-widest text-[10px] italic">Priority_Allocation</h3>
            <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
          </div>
          <div className="flex-1 min-h-0 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black tracking-tighter">{inProgressTasks}</span>
              <span className="text-[8px] opacity-40 uppercase tracking-[0.2em] font-black">Pending</span>
            </div>
          </div>
          <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 mt-2 shrink-0">
            {priorityData.map((p) => (
              <div key={p.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                <span className="text-[8px] font-black opacity-60 uppercase tracking-widest">{p.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Recent Activity / Feed */}
        <div className={cn(
          "glass rounded-[2rem] p-5 flex flex-col min-h-0",
          theme === 'light' ? 'bg-white border-purple-100 shadow-sm' : ''
        )}>
          <div className="flex items-center justify-between mb-4 shrink-0">
            <h3 className="font-black uppercase tracking-widest text-[10px] italic">Activity_Log</h3>
            <TrendingUp className="w-3 h-3 text-emerald-500" />
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className={cn(
                "p-3 rounded-2xl flex items-center gap-3 border transition-all hover:translate-x-1",
                theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-purple-50/50 border-purple-100 shadow-[2px_2px_0px_0px_rgba(124,58,237,0.1)]'
              )}>
                <div className={cn(
                  "w-1 h-8 rounded-full",
                  task.completed ? "bg-emerald-500" : (task.priority === 'chaos' ? "bg-purple-600" : "bg-pink-500")
                )} />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold truncate leading-tight uppercase">{task.title}</p>
                  <p className="text-[8px] opacity-40 font-bold uppercase tracking-wider">{task.category || 'Untracked'}</p>
                </div>
                {task.completed ? <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" /> : <Clock className="w-3 h-3 opacity-20 shrink-0" />}
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 opacity-20 h-full">
                <AlertCircle className="w-8 h-8 mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest">No Stream Data</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row - Wide Activity Map */}
      <div className={cn(
        "glass rounded-[2rem] p-5 shrink-0 grow-0",
        theme === 'light' ? 'bg-white border-purple-100 shadow-sm' : ''
      )}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-black uppercase tracking-widest text-[10px] italic">Weekly_Trend</h3>
          <span className="text-[8px] font-black opacity-40 uppercase tracking-[0.2em]">Growth Analysis</span>
        </div>
        <div className="flex items-center gap-2">
          {[...Array(24)].map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "flex-1 h-3 rounded-sm transition-all duration-500",
                i < (completionRate / 100) * 24 
                  ? "bg-gradient-to-t from-violet-600 to-pink-500 shadow-[0_0_10px_rgba(124,58,237,0.3)]" 
                  : (theme === 'dark' ? "bg-white/5" : "bg-purple-100")
              )}
              style={{ height: `${8 + Math.sin(i * 0.5) * 4}px` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CompactMetric({ label, value, icon, theme }: { label: string, value: string, icon: ReactNode, theme: string }) {
  return (
    <div className={cn(
      "glass p-4 rounded-[2rem] flex flex-col justify-between min-w-[100px]",
      theme === 'light' ? 'bg-white border-purple-100 shadow-sm' : ''
    )}>
      <div className="flex items-center justify-between mb-3">
        {icon}
        <span className="text-[8px] font-black opacity-30 uppercase tracking-widest">{label}</span>
      </div>
      <p className="font-black text-xs uppercase tracking-widest truncate">{value}</p>
    </div>
  );
}
