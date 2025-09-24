import { json } from '@sveltejs/kit';

export async function POST() {
  const headers = new Headers();
  headers.append('Set-Cookie', `auth-token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/`);
  
  return json({ message: 'Logged out successfully' }, { headers });
}