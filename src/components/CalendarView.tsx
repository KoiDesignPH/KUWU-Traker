import React, { useState, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval, 
  parseISO,
  isToday
} from 'date-fns';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  Tag, 
  Trash2, 
  CheckCircle2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Event, Category, Task } from '../types';
import { cn } from '../lib/utils';
import { apiService } from '../lib/apiService';

interface CalendarViewProps {
  userId: string;
  theme: 'dark' | 'light';
}

export function CalendarView({ userId, theme }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<Category>('personal');
  const [eventStart, setEventStart] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [eventEnd, setEventEnd] = useState(format(addDays(new Date(), 0), "yyyy-MM-dd'T'HH:mm"));
  const [eventNotes, setEventNotes] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState(15);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [eventsData, tasksData] = await Promise.all([
        apiService.getEvents(),
        apiService.getTasks()
      ]);
      setEvents(eventsData);
      setTasks(tasksData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const eventId = Math.random().toString(36).substr(2, 9);
      await apiService.createEvent({
        id: eventId,
        title: eventTitle,
        category: eventCategory,
        startTime: eventStart,
        endTime: eventEnd,
        notes: eventNotes,
        userId,
        reminder: {
          enabled: reminderEnabled,
          minutesBefore: reminderTime,
          alarm: true
        }
      });
      setIsEventModalOpen(false);
      setEventTitle('');
      await fetchData();
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (confirm("Delete this event?")) {
      try {
        await apiService.deleteEvent(id);
        await fetchData();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Calendar</h2>
        <p className="text-sm opacity-40 font-medium">Manage your schedule and events</p>
      </div>
      <div className="flex items-center gap-4 bg-current/5 p-1.5 rounded-2xl">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-current/10 rounded-xl transition-all">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-bold min-w-[120px] text-center">
          {format(currentMonth, 'MMMM yyyy')}
        </span>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-current/10 rounded-xl transition-all">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-4">
        {days.map(day => (
          <div key={day} className="text-center text-[10px] font-bold uppercase tracking-widest opacity-30 py-2">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });
    const isDark = theme === 'dark';

    return (
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map(day => {
          const dayEvents = events.filter(e => isSameDay(e.startTime.toDate(), day));
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isTodayDate = isToday(day);
          
          let dayStatus = 'free';
          if (dayEvents.length >= 3) dayStatus = 'busy';
          else if (dayEvents.length > 0) dayStatus = 'events';

          return (
            <button
              key={day.toString()}
              onClick={() => setSelectedDate(day)}
              className={cn(
                "relative aspect-square p-2 rounded-2xl transition-all duration-300 flex flex-col items-center justify-center group",
                !isCurrentMonth && "opacity-20",
                isSelected 
                  ? (isDark ? "bg-white text-black scale-105 shadow-xl shadow-white/5" : "bg-black text-white scale-105 shadow-xl shadow-black/10")
                  : (isDark ? "hover:bg-white/5" : "hover:bg-black/5"),
                isTodayDate && !isSelected && "border border-current/20"
              )}
            >
              <span className="text-sm font-bold z-10">{format(day, 'd')}</span>
              
              {dayEvents.length > 0 && !isSelected && (
                <div className={cn(
                  "absolute bottom-2 w-1.5 h-1.5 rounded-full",
                  dayStatus === 'busy' ? "bg-pink-500" : "bg-indigo-500"
                )} />
              )}
              
              {isTodayDate && !isSelected && (
                <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const selectedDayEvents = events.filter(e => isSameDay(e.startTime.toDate(), selectedDate));
  const selectedDayTasks = tasks.filter(t => !t.completed && t.dueDate && isSameDay(t.dueDate.toDate(), selectedDate));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Calendar Grid */}
      <div className="lg:col-span-7">
        {renderHeader()}
        <div className={cn(
          "p-6 rounded-[2.5rem] border",
          theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
        )}>
          {renderDays()}
          {renderCells()}
        </div>
      </div>

      {/* Day Panel */}
      <div className="lg:col-span-5 space-y-8">
        <div className={cn(
          "p-8 rounded-[2.5rem] border h-full flex flex-col",
          theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
        )}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold opacity-40 uppercase tracking-widest">{format(selectedDate, 'EEEE')}</p>
              <h3 className="text-2xl font-bold tracking-tight mt-1">{format(selectedDate, 'MMMM d, yyyy')}</h3>
            </div>
            <div className={cn(
              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
              selectedDayEvents.length >= 3 ? "bg-pink-500/10 text-pink-500" : 
              selectedDayEvents.length > 0 ? "bg-indigo-500/10 text-indigo-500" :
              "bg-emerald-500/10 text-emerald-500"
            )}>
              {selectedDayEvents.length >= 3 ? 'Busy' : 
               selectedDayEvents.length > 0 ? `${selectedDayEvents.length} Events` : 
               'Free'}
            </div>
          </div>

          <button 
            onClick={() => {
              setEventStart(format(selectedDate, "yyyy-MM-dd'T'HH:mm"));
              setEventEnd(format(selectedDate, "yyyy-MM-dd'T'HH:mm"));
              setIsEventModalOpen(true);
            }}
            className={cn(
              "w-full flex items-center justify-center gap-2 py-4 rounded-2xl transition-all font-bold text-sm mb-8",
              theme === 'dark' ? "bg-white text-black hover:bg-white/90" : "bg-black text-white hover:bg-black/90"
            )}
          >
            <Plus className="w-5 h-5" />
            Add Event
          </button>

          <div className="flex-1 space-y-6 overflow-y-auto no-scrollbar pb-6">
            {selectedDayEvents.length === 0 && selectedDayTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 opacity-20">
                <CalendarIcon className="w-12 h-12 mb-4" />
                <p className="text-sm font-medium">No schedule for today</p>
              </div>
            ) : (
              <>
                {selectedDayEvents.length > 0 && (
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 px-1">Events</p>
                    {selectedDayEvents.map(event => (
                      <div 
                        key={event.id}
                        className={cn(
                          "group p-5 rounded-3xl border transition-all hover:scale-[1.02]",
                          theme === 'dark' ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-black/5 hover:shadow-xl shadow-black/5"
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-base tracking-tight">{event.title}</h4>
                            <div className="flex items-center gap-3 mt-2 opacity-50 text-[11px] font-medium">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {format(event.startTime.toDate(), 'h:mm a')}
                              </span>
                              <span className="flex items-center gap-1 capitalize">
                                <Tag className="w-3.5 h-3.5" />
                                {event.category}
                              </span>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleDeleteEvent(event.id)}
                            className="p-1.5 opacity-0 group-hover:opacity-100 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedDayTasks.length > 0 && (
                  <div className="space-y-4 mt-8">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 px-1">Linked Tasks</p>
                    {selectedDayTasks.map(task => (
                      <div 
                        key={task.id}
                        className={cn(
                          "p-4 rounded-3xl border flex items-center gap-4",
                          theme === 'dark' ? "bg-white/[0.02] border-white/5" : "bg-black/[0.02] border-black/5"
                        )}
                      >
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          task.category === 'work' ? "bg-indigo-500" : task.category === 'school' ? "bg-pink-500" : "bg-emerald-500"
                        )} />
                        <span className="text-sm font-medium flex-1 truncate">{task.title}</span>
                        <CheckCircle2 className="w-4 h-4 opacity-20" />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <AnimatePresence>
        {isEventModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-10">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEventModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={cn(
                "relative w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl",
                theme === 'dark' ? "bg-zinc-900 border border-white/5" : "bg-white border border-black/5"
              )}
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                      <CalendarIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">New Event</h3>
                      <p className="text-xs font-medium opacity-40">Schedule something meaningful</p>
                    </div>
                  </div>
                  <button onClick={() => setIsEventModalOpen(false)} className="p-2 hover:bg-current/10 rounded-xl transition-all opacity-40">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleAddEvent} className="space-y-6">
                  <div className="space-y-5">
                    <div>
                      <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Event Title</label>
                      <input 
                        required
                        type="text" 
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                        placeholder="What's happening?"
                        className={cn(
                          "w-full border rounded-2xl py-3.5 px-5 outline-none transition-all font-semibold text-sm",
                          theme === 'dark' ? "bg-white/5 border-white/5 focus:bg-white/10 text-white" : "bg-black/5 border-black/5 focus:bg-white"
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Start Time</label>
                        <input 
                          required
                          type="datetime-local" 
                          value={eventStart}
                          onChange={(e) => setEventStart(e.target.value)}
                          className={cn(
                            "w-full border rounded-2xl py-3.5 px-4 outline-none transition-all font-bold text-xs [color-scheme:dark]",
                            theme === 'dark' ? "bg-white/5 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">End Time</label>
                        <input 
                          required
                          type="datetime-local" 
                          value={eventEnd}
                          onChange={(e) => setEventEnd(e.target.value)}
                          className={cn(
                            "w-full border rounded-2xl py-3.5 px-4 outline-none transition-all font-bold text-xs [color-scheme:dark]",
                            theme === 'dark' ? "bg-white/5 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                          )}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Category</label>
                        <select 
                          value={eventCategory}
                          onChange={(e) => setEventCategory(e.target.value as Category)}
                          className={cn(
                            "w-full border rounded-2xl py-3.5 px-4 outline-none appearance-none font-bold text-xs",
                            theme === 'dark' ? "bg-white/5 border-white/5 text-white" : "bg-black/5 border-black/5 text-black"
                          )}
                        >
                          <option value="work">Work</option>
                          <option value="school">School</option>
                          <option value="personal">Personal</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between pt-8 px-2">
                        <span className="text-xs font-bold opacity-40">Reminder</span>
                        <button 
                          type="button"
                          onClick={() => setReminderEnabled(!reminderEnabled)}
                          className={cn(
                            "w-10 h-5 rounded-full transition-all relative border",
                            reminderEnabled ? "bg-indigo-500 border-indigo-400" : "bg-current/10 border-current/10"
                          )}
                        >
                          <div className={cn(
                            "absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all",
                            reminderEnabled ? "left-[22px]" : "left-0.5"
                          )} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold opacity-30 mb-2.5 block ml-1">Notes</label>
                      <textarea 
                        rows={2}
                        value={eventNotes}
                        onChange={(e) => setEventNotes(e.target.value)}
                        placeholder="Optional details..."
                        className={cn(
                          "w-full border rounded-2xl py-3.5 px-5 outline-none transition-all font-medium text-xs resize-none",
                          theme === 'dark' ? "bg-white/5 border-white/5 focus:bg-white/10 text-white" : "bg-black/5 border-black/5 focus:bg-white"
                        )}
                      />
                    </div>
                  </div>

                  <button 
                    disabled={submitting}
                    type="submit"
                    className={cn(
                      "w-full py-4 rounded-2xl font-bold text-sm transition-all shadow-xl flex items-center justify-center gap-3 mt-4",
                      theme === 'dark' ? "bg-white text-black hover:bg-white/90" : "bg-black text-white hover:bg-black/90"
                    )}
                  >
                    {submitting ? "Creating..." : "Create Event"}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
