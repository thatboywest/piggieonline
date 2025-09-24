import { json } from '@sveltejs/kit';
import { generateToken } from '$lib/auth.js';
import User from '$lib/server/models/Users';
import { connectToDatabase } from '$lib/server/database';

export async function POST({ request }) {
  try {
    await connectToDatabase();
    
    const { name, email, phoneNumber, password } = await request.json();

    if (!name || !email || !password) {
      return json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return json({ error: 'Invalid email format' }, { status: 400 });
    }

    if (password.length < 8) {
      return json({ error: 'Password must be at least 8 characters long' }, { status: 400 });
    }

    if (phoneNumber && phoneNumber.trim()) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ''))) {
        return json({ error: 'Invalid phone number format' }, { status: 400 });
      }
    }

    const sanitizedName = name.trim();
    const sanitizedEmail = email.toLowerCase().trim();
    const sanitizedPhone = phoneNumber ? phoneNumber.trim() : undefined;

    const existingUser = await User.findOne({
      $or: [
        { email: sanitizedEmail },
        ...(sanitizedPhone ? [{ phoneNumber: sanitizedPhone }] : [])
      ]
    });

    if (existingUser) {
      if (existingUser.email === sanitizedEmail) {
        return json({ error: 'Email already registered' }, { status: 409 });
      }
      if (existingUser.phoneNumber === sanitizedPhone) {
        return json({ error: 'Phone number already registered' }, { status: 409 });
      }
    }

    // DON'T hash here - let the model's pre-save hook handle it
    const user = new User({
      name: sanitizedName,
      email: sanitizedEmail,
      phoneNumber: sanitizedPhone,
      password: password, // Pass plain password - model will hash it
      status: 'active'
    });

    await user.save();

    const token = generateToken(user._id, user.email);

    const headers = new Headers();
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions = [
      `auth-token=${token}`,
      'HttpOnly',
      isProduction ? 'Secure' : '',
      'SameSite=Strict',
      `Max-Age=${7 * 24 * 60 * 60}`,
      'Path=/'
    ].filter(Boolean).join('; ');
    
    headers.append('Set-Cookie', cookieOptions);

    return json(
      { 
        message: 'Registration successful',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phoneNumber: user.phoneNumber
        }
      },
      { headers }
    );

  } catch (error) {
    console.error('Registration error:', error);
    return json({ error: 'Registration failed' }, { status: 500 });
  }
}