/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LocalUser {
  id: number;
  username: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

const API_BASE = '/api/auth';

export async function signUp(username: string, email: string, password: string, displayName?: string) {
  const res = await fetch(`${API_BASE}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password, displayName }),
  });
  
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sign up failed');
  
  localStorage.setItem('kuwu_token', data.token);
  return data.user as LocalUser;
}

export async function login(username: string, password: string) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  
  localStorage.setItem('kuwu_token', data.token);
  return data.user as LocalUser;
}

export async function getCurrentUser(): Promise<LocalUser | null> {
  const token = localStorage.getItem('kuwu_token');
  if (!token) return null;

  const res = await fetch(`${API_BASE}/me`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  
  if (!res.ok) {
    localStorage.removeItem('kuwu_token');
    return null;
  }
  
  return await res.json() as LocalUser;
}

export function logout() {
  localStorage.removeItem('kuwu_token');
}
