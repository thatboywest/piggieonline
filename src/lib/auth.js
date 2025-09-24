// lib/auth.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';
const JWT_EXPIRES_IN = '7d';

export function generateToken(userId, email) {
  return jwt.sign(
    {
      userId,
      email,
      iat: Math.floor(Date.now() / 1000)
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// For SvelteKit API routes
export async function verifyToken(request) {
  try {
    let token = null;

    // Safety check for request and headers
    if (!request || !request.headers) {
      return null;
    }

    // Method 1: Try Authorization header
    const authHeader = request.headers.get?.('authorization') ||
                      request.headers.get?.('Authorization');
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }

    // Method 2: Try cookies if no Bearer token
    if (!token) {
      const cookieHeader = request.headers.get?.('cookie') ||
                          request.headers.get?.('Cookie');
      
      if (cookieHeader) {
        const cookies = Object.fromEntries(
          cookieHeader.split('; ').map(cookie => cookie.split('='))
        );
        token = cookies['auth-token'] || cookies.authToken || cookies.token;
      }
    }

    if (!token) {
      return null;
    }

    // Verify the token
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;

  } catch (error) {
    console.error('Token verification failed:', error.message);
    return null;
  }
}

// Alternative: Extract token manually from event object
export async function verifyTokenFromEvent(event) {
  try {
    let token = null;

    // Safety check for event
    if (!event) {
      return null;
    }

    // Try Authorization header
    if (event.request && event.request.headers) {
      const authHeader = event.request.headers.get?.('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    // Try cookies
    if (!token && event.cookies && typeof event.cookies.get === 'function') {
      token = event.cookies.get('auth-token') || 
              event.cookies.get('authToken') || 
              event.cookies.get('token');
    }

    if (!token) {
      return null;
    }

    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return null;
  }
}

// Simple token verification for when you already have the token
export function verifyTokenString(token) {
  try {
    if (!token) return null;
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}