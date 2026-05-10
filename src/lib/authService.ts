
export interface LocalUser {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

export const localAuth = {
  signUp: async (data: any) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Signup failed');
    
    localStorage.setItem('kuwu_token', result.token);
    localStorage.setItem('kuwu_user', JSON.stringify(result.user));
    return result.user;
  },

  signIn: async (data: any) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Signin failed');
    
    localStorage.setItem('kuwu_token', result.token);
    localStorage.setItem('kuwu_user', JSON.stringify(result.user));
    return result.user;
  },

  logout: () => {
    localStorage.removeItem('kuwu_token');
    localStorage.removeItem('kuwu_user');
  },

  getCurrentUser: (): LocalUser | null => {
    const user = localStorage.getItem('kuwu_user');
    return user ? JSON.parse(user) : null;
  }
};
