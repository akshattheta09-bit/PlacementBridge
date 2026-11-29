import { NextResponse, type NextRequest } from 'next/server';
import { supabase } from '@/lib/supabase';
import {
  profileIntentCookie,
  signInDestination,
} from '@/lib/sign-in-destination';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  if (code) {
    const client = await supabase();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) {
      const toProfile =
        request.cookies.get(profileIntentCookie)?.value === 'profile';
      const response = NextResponse.redirect(
        new URL(signInDestination(toProfile), request.url),
      );
      response.cookies.set(profileIntentCookie, '', {
        path: '/auth/callback',
        maxAge: 0,
      });
      return response;
    }
  }
  return NextResponse.redirect(new URL('/login?error=oauth', request.url));
}
