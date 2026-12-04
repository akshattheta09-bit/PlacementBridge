import { ThemeSwitch } from '../theme-switch';
import { AuthError } from 'next-auth';
import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser, signIn } from '@/lib/auth';
import { Brand } from '../identity';
import { supabase } from '@/lib/supabase';
import {
  profileIntentCookie,
  signInDestination,
} from '@/lib/sign-in-destination';

function ProfileOption() {
  return (
    <label className="login-profile-option">
      <input type="checkbox" name="openProfile" value="yes" /> Open my profile
      after sign-in
    </label>
  );
}

const demoAccounts = [
  ['Student', 'student@example.test'],
  ['Placement officer', 'officer@example.test'],
  ['Second officer', 'approver@example.test'],
  ['Grievance reviewer', 'reviewer@example.test'],
  ['Administrator', 'admin@example.test'],
] as const;

async function localDemoEnabled() {
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.APP_MODE !== 'development' ||
    process.env.ENABLE_LOCAL_DEMO_SIGN_IN !== 'true' ||
    !process.env.DEMO_PASSWORD
  )
    return false;
  const url = URL.canParse(process.env.AUTH_URL ?? '')
    ? new URL(process.env.AUTH_URL!)
    : null;
  const loopbackNames = ['localhost', '127.0.0.1'];
  if (!url || !loopbackNames.includes(url.hostname)) return false;
  const host = (await headers()).get('host');
  const port = url.port ? `:${url.port}` : '';
  return loopbackNames.some((name) => host === `${name}${port}`);
}

async function authenticate(
  email: FormDataEntryValue | null,
  password: FormDataEntryValue | null,
  openProfile: boolean,
  destination = signInDestination(openProfile),
) {
  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: destination,
    });
  } catch (error) {
    if (error instanceof AuthError) redirect('/login?error=1');
    throw error;
  }
}

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await currentUser()) redirect('/portal?start=1');
  const { error } = await searchParams;
  const googleEnabled = Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_PUBLISHABLE_KEY &&
    process.env.APP_URL,
  );
  const demoEnabled =
    !process.env.SUPABASE_URL &&
    !process.env.SUPABASE_PUBLISHABLE_KEY &&
    process.env.APP_MODE === 'development' &&
    process.env.NODE_ENV !== 'production';
  const showWorkspacePicker = demoEnabled && (await localDemoEnabled());
  return (
    <div className="login-site">
      <header className="site-header login-header container">
        <Brand />
        <div className="login-header-actions">
          <ThemeSwitch />
          <Link className="text-link" href="/">
            Back to home
          </Link>
        </div>
      </header>
      <main className="login-shell" id="main-content">
        <section className="login-panel">
          <h1>
            {showWorkspacePicker
              ? 'Choose a workspace'
              : 'Sign in to PlacementBridge'}
          </h1>
          <p className="login-description">
            {showWorkspacePicker
              ? 'Select a role to open its dashboard.'
              : googleEnabled
                ? 'Sign in with Google to register as a student. Other roles require administrator approval.'
                : demoEnabled
                  ? 'Sign in with your local account.'
                  : 'Sign-in is unavailable until Google authentication is configured.'}
          </p>
          {error && (
            <p className="feedback error" role="alert">
              {error === 'oauth'
                ? 'Google sign-in did not complete. Please try again.'
                : 'Sign-in failed. Try again or check your local account settings.'}
            </p>
          )}
          {googleEnabled && (
            <form
              action={async (form) => {
                'use server';
                const client = await supabase();
                const appUrl = process.env.APP_URL;
                if (!appUrl) throw new Error('APP_URL is required');
                const { data, error } = await client.auth.signInWithOAuth({
                  provider: 'google',
                  options: {
                    redirectTo: new URL('/auth/callback', appUrl).toString(),
                  },
                });
                if (error || !data.url) redirect('/login?error=oauth');
                const store = await cookies();
                store.set(
                  profileIntentCookie,
                  form.get('openProfile') === 'yes' ? 'profile' : 'workspace',
                  {
                    httpOnly: true,
                    sameSite: 'lax',
                    secure: new URL(appUrl).protocol === 'https:',
                    path: '/auth/callback',
                    maxAge: 600,
                  },
                );
                redirect(data.url);
              }}
            >
              <ProfileOption />
              <button className="button">Continue with Google</button>
            </form>
          )}
          {demoEnabled && !showWorkspacePicker && (
            <form
              id="credentials"
              className="form"
              action={async (data) => {
                'use server';
                await authenticate(
                  data.get('email'),
                  data.get('password'),
                  data.get('openProfile') === 'yes',
                );
              }}
            >
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
              />
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
              <ProfileOption />
              <button className="button">Sign in</button>
            </form>
          )}
          {showWorkspacePicker && (
            <form
              className="demo-picker"
              action={async (data) => {
                'use server';
                if (!(await localDemoEnabled())) redirect('/login');
                const account = demoAccounts.find(
                  ([, email]) => email === data.get('account'),
                );
                if (!account) redirect('/login?error=1');
                await authenticate(
                  account[1],
                  process.env.DEMO_PASSWORD!,
                  data.get('openProfile') === 'yes',
                  account[1] === 'approver@example.test' &&
                    data.get('openProfile') !== 'yes'
                    ? '/portal?view=review'
                    : undefined,
                );
              }}
            >
              <div>
                {demoAccounts.map(([label, email]) => (
                  <button
                    key={email}
                    className="demo-account"
                    name="account"
                    value={email}
                  >
                    <span>{label}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
              <ProfileOption />
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
