/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Layout, LogIn, CheckCircle2, ListTodo, Plus, Sidebar as SidebarIcon, Search, Bell, Settings, LogOut, Loader2, Sun, Moon, User as UserIcon, Mail, Lock, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Dashboard } from './components/Dashboard';
import { TaskList } from './components/TaskList';
import { Sidebar } from './components/Sidebar';
import { TaskForm } from './components/TaskForm';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { FocusTimer } from './components/FocusTimer';
import { localAuth, LocalUser } from './lib/authService';

export default function App() {
  const [user] = useState<LocalUser>({ 
    id: 'default-user', 
    username: 'guest', 
    email: 'guest@example.com', 
    displayName: 'Guest User',
    photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest'
  });
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeView, setActiveView] = useState<'dashboard' | 'calendar' | 'tasks' | 'settings'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [isFocusTimerOpen, setIsFocusTimerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'tl' | 'ja'>('en');
  const [bgKey, setBgKey] = useState(0);

  const logout = () => {
    setIsUserMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setIsNotificationsOpen(false);
      setIsUserMenuOpen(false);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    setBgKey(prev => prev + 1);
  }, [theme, activeView]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const bgPositions = [
    '0% 0%', '100% 0%', '100% 100%', '0% 100%', '50% 50%', '25% 75%', '75% 25%'
  ];
  const currentBgPos = bgPositions[bgKey % bgPositions.length];

  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  if (loading) {
    return (
      <div className={`h-screen w-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[#05020D]' : 'bg-[#F8F7FF]'}`}>
        <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "h-screen w-screen flex overflow-hidden p-0 transition-all duration-700 mesh-gradient",
        `theme-${theme}`,
        theme === 'dark' ? 'text-white' : 'text-slate-900'
      )}
      style={{ backgroundPosition: currentBgPos }}
    >
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        activeView={activeView} 
        setActiveView={setActiveView} 
        user={user as any}
        theme={theme}
      />

      <main className={cn(
        "flex-1 flex flex-col min-w-0 glass relative z-10 overflow-hidden m-2 md:m-4 rounded-[2.5rem] transition-all",
        theme === 'light' ? 'bg-white/60 border-purple-100 shadow-2xl' : 'bg-punk-obsidian/40 border-white/5'
      )}>
        <header className="h-20 flex items-center justify-between px-10 shrink-0">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl hover:bg-current/5 transition-all lg:hidden"
            >
              <SidebarIcon className="w-5 h-5 opacity-40" />
            </button>
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">View</span>
              <h1 className="text-xl font-black uppercase italic tracking-tighter grad-purple-pink bg-clip-text text-transparent">{activeView}</h1>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative group min-w-[240px] hidden sm:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-20" />
              <input 
                type="text" 
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "w-full border rounded-2xl py-2.5 pl-11 pr-4 focus:bg-current/[0.02] text-xs font-semibold transition-all",
                  theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-purple-50 border-purple-100'
                )}
              />
            </div>

            <div className="flex items-center gap-4 relative">
              <button 
                onClick={toggleTheme}
                className={cn(
                  "p-2.5 rounded-xl transition-all",
                  theme === 'dark' ? "bg-white/5 text-pink-400 hover:bg-white/10" : "bg-purple-50 text-purple-600 hover:bg-purple-100"
                )}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button 
                onClick={(e) => { e.stopPropagation(); setIsNotificationsOpen(!isNotificationsOpen); setIsUserMenuOpen(false); }}
                className={cn(
                  "p-2.5 relative hover:bg-current/5 rounded-xl transition-all",
                  isNotificationsOpen ? "opacity-100 bg-current/10" : "opacity-50 hover:opacity-100"
                )}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-pink-500 rounded-full animate-pulse" />
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    onClick={stopPropagation}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={cn(
                      "absolute top-full right-0 mt-4 w-80 rounded-[2rem] border shadow-2xl p-6 z-[120]",
                      theme === 'dark' ? "bg-punk-obsidian border-white/10" : "bg-white border-purple-100"
                    )}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-sm tracking-tight">System Notifications</h3>
                      <button className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100">Clear All</button>
                    </div>
                    <div className="space-y-4">
                      <NotificationItem 
                        title="Sync Complete" 
                        desc="Daily objectives have been synchronized." 
                        time="Just now" 
                        theme={theme} 
                      />
                      <NotificationItem 
                        title="Session Ended" 
                        desc="Focus session concluded successfully." 
                        time="12m ago" 
                        theme={theme} 
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <div 
                onClick={(e) => { e.stopPropagation(); setIsUserMenuOpen(!isUserMenuOpen); setIsNotificationsOpen(false); }}
                className="flex items-center gap-3 p-1 pr-3 rounded-2xl hover:bg-current/5 transition-all cursor-pointer relative z-[130]"
              >
                <img src={user.photoURL || ''} className="w-9 h-9 rounded-xl shadow-lg ring-2 ring-white/10" alt="User" />
                <div className="hidden lg:block">
                  <p className="text-[12px] font-bold leading-none">{user.displayName}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mt-1">Status: Active</p>
                </div>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      onClick={stopPropagation}
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className={cn(
                        "absolute top-full right-0 mt-4 w-64 rounded-[2rem] border shadow-2xl overflow-hidden",
                        theme === 'dark' ? "bg-punk-obsidian border-white/10 shadow-purple-500/10" : "bg-white border-purple-100"
                      )}
                    >
                      <div className="p-6 border-b border-current/5 bg-current/[0.02]">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Account Profile</p>
                        <h3 className="font-bold text-sm tracking-tight">{user.displayName}</h3>
                        <p className="text-[11px] font-medium opacity-40 truncate">{user.email}</p>
                        <button className="text-[11px] text-pink-500 font-bold mt-2 hover:underline">Edit user details</button>
                      </div>

                      <div className="p-4 space-y-1">
                        <div className="px-2 py-2">
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-3">Language</p>
                          <div className="flex gap-1.5">
                            {(['en', 'tl', 'ja'] as const).map((lang) => (
                              <button
                                key={lang}
                                onClick={() => setLanguage(lang)}
                                className={cn(
                                  "flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all",
                                  language === lang 
                                    ? "bg-pink-500 text-white" 
                                    : "bg-current/5 hover:bg-current/10 opacity-60 hover:opacity-100"
                                )}
                              >
                                {lang}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button 
                          onClick={() => setActiveView('settings')}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-current/5 transition-all text-sm font-medium"
                        >
                          <Settings className="w-4 h-4 opacity-40" />
                          Settings
                        </button>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <div className={cn(
          "flex-1 px-10 pb-10 pt-4 custom-scrollbar",
          activeView === 'dashboard' ? 'overflow-hidden' : 'overflow-y-auto'
        )}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full"
            >
              {activeView === 'calendar' ? (
                <CalendarView userId={user.id} theme={theme} />
              ) : activeView === 'dashboard' ? (
                <Dashboard userId={user.id} theme={theme} />
              ) : activeView === 'tasks' ? (
                <TaskList userId={user.id} searchQuery={searchQuery} theme={theme} setIsFocusTimerOpen={setIsFocusTimerOpen} />
              ) : (
                <SettingsView theme={theme} setTheme={setTheme} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {isTaskFormOpen && (
          <TaskForm 
            userId={user.id} 
            onClose={() => setIsTaskFormOpen(false)} 
            theme={theme}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isFocusTimerOpen && (
          <FocusTimer 
            task={null} 
            onClose={() => setIsFocusTimerOpen(false)} 
            theme={theme}
            userId={user.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function NotificationItem({ title, desc, time, theme }: { title: string, desc: string, time: string, theme: string }) {
  return (
    <div className={cn(
      "p-4 rounded-2xl cursor-pointer transition-all",
      theme === 'dark' ? "hover:bg-white/5" : "hover:bg-black/5"
    )}>
      <div className="flex items-center justify-between mb-1">
        <h4 className="text-[11px] font-bold uppercase tracking-widest">{title}</h4>
        <span className="text-[9px] opacity-40 font-medium">{time}</span>
      </div>
      <p className="text-xs opacity-60 leading-snug">{desc}</p>
    </div>
  );
}
