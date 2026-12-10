// Optional sign-in (Firebase Auth: Google and email link only) to sync page pins across devices.
// Firebase loads with dynamic imports only after a click, so visitors who never sign in download none of it.
// Firestore rules (firestore.rules in this folder) allow each user to read and write only users/{uid}.
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

interface Pin {
  path: string;
  title: string;
  at: number;
}

const PINS_KEY = 'c127:pins';
const EMAIL_KEY = 'c127:email-for-link';

export function readPins(): Pin[] {
  try {
    const v = JSON.parse(localStorage.getItem(PINS_KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? (v as Pin[]).filter(p => typeof p?.path === 'string' && p.path.startsWith('/')) : [];
  } catch {
    return [];
  }
}

/** Union by path, newest timestamp wins, capped at 100. Pure, exported for tests. */
export function mergePins(a: readonly Pin[], b: readonly Pin[]): Pin[] {
  const byPath = new Map<string, Pin>();
  for (const p of [...a, ...b]) {
    const prev = byPath.get(p.path);
    if (!prev || p.at > prev.at) byPath.set(p.path, p);
  }
  return [...byPath.values()].sort((x, y) => x.at - y.at).slice(-100);
}

async function firebase(config: FirebaseWebConfig) {
  const [appMod, authMod, storeMod] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore/lite'),
  ]);
  const app = appMod.getApps()[0] ?? appMod.initializeApp(config);
  return { auth: authMod.getAuth(app), db: storeMod.getFirestore(app), authMod, storeMod };
}

export default function AccountPanel({ config }: { config: FirebaseWebConfig | null }) {
  const [user, setUser] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [pins, setPins] = useState<Pin[]>([]);

  useEffect(() => {
    setPins(readPins());
    if (!config) return;
    const href = window.location.href;
    const fromLink = new URL(href).searchParams.get('mode') === 'signIn';
    let stop: (() => void) | undefined;
    void firebase(config).then(async ({ auth, authMod }) => {
      if (fromLink && authMod.isSignInWithEmailLink(auth, href)) {
        let saved: string | null = null;
        try {
          saved = localStorage.getItem(EMAIL_KEY);
        } catch {}
        if (saved) {
          await authMod.signInWithEmailLink(auth, saved, href);
          window.history.replaceState(null, '', '/account/');
        } else setMessage('Enter the same email address again to finish signing in.');
      }
      stop = authMod.onAuthStateChanged(auth, u => setUser(u ? (u.email ?? 'your account') : null));
    });
    return () => stop?.();
  }, [config]);

  if (!config) {
    return (
      <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
        Sign-in is not configured on this build. Pins still work in this browser.
      </p>
    );
  }

  async function google() {
    const { auth, authMod } = await firebase(config!);
    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await authMod
      .signInWithPopup(auth, provider)
      .catch((e: unknown) => setMessage(e instanceof Error ? e.message : 'Sign-in failed'));
  }

  async function sendLink() {
    const { auth, authMod } = await firebase(config!);
    try {
      await authMod.sendSignInLinkToEmail(auth, email, {
        url: `${window.location.origin}/account/`,
        handleCodeInApp: true,
      });
      localStorage.setItem(EMAIL_KEY, email);
      setMessage('Check your inbox for the sign-in link.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not send the link');
    }
  }

  async function sync() {
    const { auth, db, storeMod } = await firebase(config!);
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const ref = storeMod.doc(db, 'users', uid);
    const snap = await storeMod.getDoc(ref);
    const remote = (snap.exists() ? (snap.data().pins as Pin[] | undefined) : undefined) ?? [];
    const merged = mergePins(readPins(), remote);
    await storeMod.setDoc(ref, { pins: merged, updatedAt: Date.now() });
    localStorage.setItem(PINS_KEY, JSON.stringify(merged));
    setPins(merged);
    setMessage(`Synced ${merged.length} pins.`);
  }

  async function signOut() {
    const { auth, authMod } = await firebase(config!);
    await authMod.signOut(auth);
  }

  return (
    <div className="grid max-w-xl gap-4">
      {user ? (
        <>
          <p>
            Signed in as <strong>{user}</strong>.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void sync()}>Sync pins now</Button>
            <Button variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </>
      ) : (
        <>
          <Button onClick={() => void google()}>Continue with Google</Button>
          <form
            className="grid gap-2"
            onSubmit={e => {
              e.preventDefault();
              void sendLink();
            }}
          >
            <label htmlFor="acc-email" className="text-sm font-medium">
              Or get a sign-in link by email
            </label>
            <Input
              id="acc-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <Button type="submit" variant="outline">
              Email me a link
            </Button>
          </form>
        </>
      )}
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
      <section aria-labelledby="pins-h">
        <h2 id="pins-h" className="font-semibold">
          Your pinned pages ({pins.length})
        </h2>
        <ul className="mt-2 grid gap-1 text-sm">
          {pins.map(p => (
            <li key={p.path}>
              <a className="underline underline-offset-4" href={p.path}>
                {p.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
