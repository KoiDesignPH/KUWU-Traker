import { Calendar, ListTodo, PieChart, Settings, LogOut, Layout, Bell } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { ReactNode } from 'react';
import { LocalUser } from '../lib/authService';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeView: string;
  setActiveView: (view: any) => void;
  user: LocalUser;
  theme: 'dark' | 'light';
}

export function Sidebar({ isOpen, activeView, setActiveView, user, theme }: SidebarProps) {
  const menuItems = [
    { id: 'calendar', icon: <Calendar className="w-5 h-5" />, label: 'Calendar' },
    { id: 'tasks', icon: <ListTodo className="w-5 h-5" />, label: 'Tasks' },
    { id: 'dashboard', icon: <Layout className="w-5 h-5" />, label: 'Dashboard' },
  ];

  return (
    <motion.aside 
      initial={false}
      animate={{ 
        width: isOpen ? 260 : 0,
        opacity: isOpen ? 1 : 0
      }}
      className={cn(
        "glass flex flex-col shrink-0 overflow-hidden relative border-r z-50",
        theme === 'light' ? "bg-white/40 border-purple-100 shadow-xl" : "bg-punk-obsidian/30 border-white/5",
        !isOpen && "md:w-0 md:p-0 md:border-0"
      )}
    >
      {/* Background Gradient Pulse */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-purple-600 via-pink-500 to-transparent" />
      </div>

      <div className="w-[260px] h-full flex flex-col p-8 relative z-10">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transform active:scale-95 transition-transform overflow-hidden grad-purple-pink p-0.5">
            <div className="w-full h-full rounded-xl bg-white flex items-center justify-center overflow-hidden">
              <img src="/KUWU_Logo.png" alt="KUWU Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          </div>
          <span className="text-2xl font-black tracking-tight uppercase italic grad-purple-pink bg-clip-text text-transparent">KUWU</span>
        </div>

        <nav className="space-y-3 flex-1">
          {menuItems.map((item) => (
            <NavItem 
              key={item.id}
              active={activeView === item.id} 
              onClick={() => setActiveView(item.id)}
              icon={item.icon}
              label={item.label}
              theme={theme}
            />
          ))}
        </nav>
      </div>
    </motion.aside>
  );
}

function NavItem({ active, onClick, icon, label, theme }: { key?: string, active: boolean, onClick: () => void, icon: ReactNode, label: string, theme: 'dark' | 'light' }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "group w-full flex items-center gap-4 px-5 py-4 rounded-[1.8rem] transition-all duration-500",
        active 
          ? "grad-purple-pink text-white shadow-lg shadow-purple-500/20 scale-[1.02]" 
          : (theme === 'dark' ? "text-white/40 hover:text-white hover:bg-white/5" : "text-black/60 hover:text-black hover:bg-purple-100/50")
      )}
    >
      <div className={cn("transition-all duration-300", active ? "scale-110" : "opacity-70 group-hover:opacity-100")}>
        {icon}
      </div>
      <span className={cn("text-xs transition-all duration-300 uppercase tracking-widest font-black", active ? "opacity-100" : "opacity-60")}>
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="active-pill"
          className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
        />
      )}
    </button>
  );
}
