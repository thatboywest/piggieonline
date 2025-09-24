// routes/api/auth/login/+server.js
import { json } from '@sveltejs/kit';
import { generateToken } from '$lib/auth.js';
import User from '$lib/server/models/Users';
import { connectToDatabase } from '$lib/server/database';
import bcrypt from 'bcrypt';

export async function POST({ request, cookies }) {
  try {
    await connectToDatabase();
    
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return json({ error: 'Email and password are required' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return json({ error: 'Invalid email format' }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (user.status === 'inactive' || user.isBlocked) {
      return json({ error: 'Account is inactive' }, { status: 401 });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = generateToken(user._id, user.email);

    // Use SvelteKit's cookies API instead of manual headers
    const isProduction = process.env.NODE_ENV === 'production';
    
    cookies.set('auth-token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
      path: '/'
    });

    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    return json({
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    
    if (error.name === 'ValidationError') {
      return json({ error: 'Invalid input data' }, { status: 400 });
    }
    
    if (error.name === 'MongoError' || error.name === 'MongooseError') {
      return json({ error: 'Database error' }, { status: 503 });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return json({ error: 'Token generation failed' }, { status: 500 });
    }
    
    return json({ error: 'Login failed' }, { status: 500 });
  }
}