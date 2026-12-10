import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { runChain, type ChatMessage } from './chain';
import { buildMessages, buildSystemPrompt, retrieve, type ContextRecord } from './context';
import { loadPuter } from './puter';
import { createProviders, KEY_IDS, KEY_PROVIDERS, type KeyId } from './providers';
import { describeState, type UiState } from './status';

interface Turn extends ChatMessage {
  readonly by?: string;
}

const SAMPLE = ['What do you work on at TCS?', 'Which MCP servers have you built?', 'What is your tech stack?'];

export default function TwinChat() {
  const [records, setRecords] = useState<ContextRecord[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [state, setState] = useState<UiState>({ kind: 'ready' });
  const [busy, setBusy] = useState(false);
  const [keys, setKeys] = useState<Partial<Record<KeyId, string>>>({});
  const stop = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch('/ai/context.json')
      .then(r => (r.ok ? r.json() : []))
      .then((d: unknown) => setRecords(Array.isArray(d) ? (d as ContextRecord[]) : []))
      .catch(() => setRecords([]));
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setDraft(q.slice(0, 500));
  }, []);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    const history: Turn[] = [...turns, { role: 'user', content: text }];
    setTurns([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setBusy(true);
    const ctrl = new AbortController();
    stop.current = ctrl;
    const system = buildSystemPrompt(retrieve(records, text));
    let answer = '';
    let by = '';
    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    await runChain({
      providers: createProviders({ getKey: id => keys[id] }),
      messages: buildMessages(system, history),
      signal: ctrl.signal,
      storage,
      onState: s => setState(s),
      onText: (p, chunk) => {
        answer += chunk;
        by = p.label;
        setTurns([...history, { role: 'assistant', content: answer, by }]);
      },
    });
    if (!answer) setTurns(history);
    setBusy(false);
    stop.current = null;
  }

  const view = describeState(state);
  return (
    <div className="grid gap-4">
      <ol aria-live="polite" className="grid gap-3">
        {turns.length === 0 && (
          <li className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            Ask about my work, projects, skills or this site. Answers use only the public pages here.
          </li>
        )}
        {turns.map((t, i) => (
          <li
            key={i}
            className={
              t.role === 'user'
                ? 'ml-auto max-w-[85%] rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground'
                : 'max-w-[85%] rounded-xl bg-muted px-4 py-2 text-sm whitespace-pre-wrap'
            }
          >
            <span className="sr-only">{t.role === 'user' ? 'You said: ' : 'Twin said: '}</span>
            {t.content || '...'}
            {t.by && <span className="mt-1 block text-xs text-muted-foreground">via {t.by}</span>}
          </li>
        ))}
      </ol>
      <p role="status" className="text-sm text-muted-foreground">
        <strong className="font-medium text-foreground">{view.label}.</strong> {view.text}
      </p>
      <form
        className="grid gap-2"
        onSubmit={e => {
          e.preventDefault();
          void ask(draft);
        }}
      >
        <label htmlFor="twin-q" className="text-sm font-medium">
          Your question
        </label>
        <Textarea
          id="twin-q"
          value={draft}
          maxLength={1000}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void ask(draft);
            }
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy || !draft.trim()}>
            Send
          </Button>
          {busy && (
            <Button type="button" variant="outline" onClick={() => stop.current?.abort('user-stop')}>
              Stop
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => void loadPuter().then(p => p.auth.signIn())}>
            Continue with Puter
          </Button>
        </div>
      </form>
      <div className="flex flex-wrap gap-2">
        {SAMPLE.map(s => (
          <Button key={s} type="button" variant="secondary" size="sm" disabled={busy} onClick={() => void ask(s)}>
            {s}
          </Button>
        ))}
      </div>
      <details className="rounded-xl border border-border p-4 text-sm">
        <summary className="cursor-pointer font-medium">Use your own free key (optional)</summary>
        <p className="mt-2 text-muted-foreground">
          Keys stay in this tab's memory and go only to the provider you pick. They are gone when you close the tab.
        </p>
        <div className="mt-3 grid gap-3">
          {KEY_IDS.map(id => (
            <div key={id} className="grid gap-1">
              <label htmlFor={`key-${id}`} className="font-medium">
                {KEY_PROVIDERS[id].label}{' '}
                <a className="font-normal underline underline-offset-4" href={KEY_PROVIDERS[id].keyUrl}>
                  get a key
                </a>
              </label>
              <Input
                id={`key-${id}`}
                type="password"
                autoComplete="off"
                value={keys[id] ?? ''}
                onChange={e => setKeys({ ...keys, [id]: e.target.value.trim() })}
              />
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
