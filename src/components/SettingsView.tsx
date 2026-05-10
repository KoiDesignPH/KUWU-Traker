import React from 'react';
import { 
  Moon, 
  Sun, 
  Bell, 
  Shield, 
  User, 
  Smartphone,
  Globe,
  Palette,
  Clock,
  Volume2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface SettingsViewProps {
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

export function SettingsView({ theme, setTheme }: SettingsViewProps) {
  const isDark = theme === 'dark';
  const [pulseColor, setPulseColor] = React.useState('#EC4899');
  const [extraTime, setExtraTime] = React.useState(5);
  const [alarmSound, setAlarmSound] = React.useState('Classic Synth');
  const [volume, setVolume] = React.useState(80);

  const colors = ['#EC4899', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');

  const handleRequestPermission = (type: string) => {
    alert(`Permission for ${type} requested. Please grant it in your browser settings if prompted.`);
  };

  return (
    <div className="max-w-4xl space-y-12 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className={cn("text-sm font-medium mt-1", isDark ? 'opacity-40' : 'opacity-60')}>Calibration & Focus Configuration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Appearance Tuning */}
        <section className={cn(
          "p-8 rounded-[2.5rem] border shadow-2xl",
          isDark ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
        )}>
          <div className="flex items-center gap-3 mb-6">
            <Palette className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Visual Calibration</h3>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="text-lg font-bold">Theme Phase</h4>
              <p className="text-xs opacity-40 font-medium">Switch between light and dark modes</p>
            </div>
            <button 
              onClick={toggleTheme}
              className={cn(
                "w-14 h-7 rounded-full transition-all relative border p-1",
                isDark ? "bg-indigo-500 border-indigo-400" : "bg-zinc-200 border-zinc-300"
              )}
            >
              <motion.div 
                animate={{ x: isDark ? 28 : 0 }}
                className="w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-sm"
              >
                {isDark ? <Moon className="w-3 h-3 text-indigo-500" /> : <Sun className="w-3 h-3 text-amber-500" />}
              </motion.div>
            </button>
          </div>
        </section>

        {/* Focus Mode Calibration */}
        <section className={cn(
          "p-8 rounded-[2.5rem] border shadow-2xl space-y-8 lg:row-span-2",
          isDark ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
        )}>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-pink-500" />
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Focus Tuning</h3>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Pulse Light Color</p>
            <div className="flex flex-wrap gap-3">
              {colors.map(color => (
                <button 
                  key={color}
                  onClick={() => setPulseColor(color)}
                  style={{ backgroundColor: color }}
                  className={cn(
                    "w-8 h-8 rounded-full transition-all flex items-center justify-center",
                    pulseColor === color ? "ring-4 ring-current/20 scale-125" : "hover:scale-110 opacity-70 hover:opacity-100"
                  )}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest opacity-40">
              <p>Additional Time</p>
              <span className="text-sm font-bold text-pink-500 normal-case">{extraTime}m</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="15" 
              value={extraTime}
              onChange={(e) => setExtraTime(parseInt(e.target.value))}
              className="w-full h-1.5 bg-current/10 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
            />
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Alarm Protocol</p>
            <select 
              value={alarmSound}
              onChange={(e) => setAlarmSound(e.target.value)}
              className={cn(
                "w-full bg-current/5 border border-white/5 p-3 rounded-xl text-sm font-medium outline-none focus:ring-2 ring-pink-500/50",
                isDark ? "text-white" : "text-black"
              )}
            >
              <option>Classic Synth</option>
              <option>Digital Heartbeat</option>
              <option>Ambient Zen</option>
              <option>Cyber Alert</option>
            </select>
          </div>
        </section>

        {/* Audio Tuning */}
        <section className={cn(
          "p-8 rounded-[2.5rem] border shadow-2xl space-y-6",
          isDark ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
        )}>
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-purple-500" />
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Audio Calibration</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest opacity-40">
              <p>Master Level</p>
              <span className="text-sm font-bold text-purple-500 normal-case">{volume}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={volume}
              onChange={(e) => setVolume(parseInt(e.target.value))}
              className="w-full h-1.5 bg-current/10 rounded-lg appearance-none cursor-pointer accent-purple-500 focus:outline-none"
            />
          </div>
        </section>

        {/* Just-In-Time Permissions Information */}
        <section className={cn(
          "p-8 rounded-[2.5rem] border shadow-2xl space-y-4 lg:col-span-2",
          isDark ? "bg-indigo-500/5 border-indigo-500/10" : "bg-indigo-50 border-indigo-200"
        )}>
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Security Protocol</h3>
          </div>
          <p className="text-sm opacity-60 leading-relaxed">
            KUWU utilizes a <span className="text-pink-500 font-bold uppercase text-[10px] tracking-widest">Just-In-Time (JIT)</span> strategy for data access. 
            Permissions for notifications or local storage will be requested specifically when you activate a corresponding feature. 
            This keeps your terminal environment clean and secure.
          </p>
          <div className="flex gap-4 pt-2">
            <button 
              onClick={() => handleRequestPermission('Notifications')}
              className="px-6 py-2 bg-current/5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-current/10 transition-all border border-current/5"
            >
              Test Notification
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
