// src/hooks.server.js
import { verifyTokenString } from '$lib/auth.js';

export async function handle({ event, resolve }) {
  // Get token from cookie
  const token = event.cookies.get('auth-token');
  
  if (token) {
    try {
      const payload = verifyTokenString(token);
      if (payload) {
        event.locals.user = payload;
      } else {
        // Invalid token, clear cookie
        event.cookies.delete('auth-token', { path: '/' });
      }
    } catch (error) {
      console.error('Token verification in hooks failed:', error.message);
      // Invalid token, clear cookie
      event.cookies.delete('auth-token', { path: '/' });
    }
  }
  
  return await resolve(event);
}