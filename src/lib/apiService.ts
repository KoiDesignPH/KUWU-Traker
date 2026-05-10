
const getHeaders = () => {
  const token = localStorage.getItem('kuwu_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

export const apiService = {
  getTasks: async () => {
    const res = await fetch('/api/tasks', { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch tasks');
    const data = await res.json();
    return data.map((t: any) => ({
      ...t,
      dueDate: t.dueDate ? { toDate: () => new Date(t.dueDate) } : null,
      createdAt: t.createdAt ? { toDate: () => new Date(t.createdAt) } : null,
      updatedAt: t.updatedAt ? { toDate: () => new Date(t.updatedAt) } : null
    }));
  },

  createTask: async (taskData: any) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(taskData)
    });
    if (!res.ok) throw new Error('Failed to create task');
    return res.json();
  },

  updateTask: async (id: string, updates: any) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error('Failed to update task');
    return res.json();
  },

  deleteTask: async (id: string) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete task');
    return res.json();
  },

  getEvents: async () => {
    const res = await fetch('/api/events', { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch events');
    const data = await res.json();
    return data.map((e: any) => ({
      ...e,
      startTime: { toDate: () => new Date(e.startTime) },
      endTime: { toDate: () => new Date(e.endTime) }
    }));
  },

  createEvent: async (eventData: any) => {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(eventData)
    });
    if (!res.ok) throw new Error('Failed to create event');
    return res.json();
  },

  deleteEvent: async (id: string) => {
    const res = await fetch(`/api/events/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete event');
    return res.json();
  }
};
