// lib/stores/auth.js
import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export const user = writable(null);

export async function login(email, password) {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      user.set(data.user);
      return { success: true };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    return { success: false, error: 'Login failed' };
  }
}

export async function register(name, email, phoneNumber, password) {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phoneNumber, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      user.set(data.user);
      return { success: true };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    return { success: false, error: 'Registration failed' };
  }
}

export async function logout() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
    user.set(null);
    if (browser) {
      window.location.href = '/';
    }
  } catch (error) {
    console.error('Logout error:', error);
  }
}