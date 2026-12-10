// Provider chain for "Ask the bench" (the digital twin). The site owns no AI key and runs no proxy.
// Order (owner decisions r16 follow-up, 2026-12-10): official free tiers first, the g4f.dev browser
// client only as the last fallback.
//   1. Pollinations Classic text API: official, anonymous, CORS *, per-IP limit (one reply at a time,
//      45 s apart, 100 a day; 402 + Retry-After when used up).
//      Source: https://raw.githubusercontent.com/pollinations/pollinations/master/APIDOCS.md
//   2. Puter.js: the visitor's own Puter account (user-pays). Loaded only after a click.
//   3. The visitor's own key for an official free tier: Google Gemini, Groq or OpenRouter. Kept in memory only.
//   4. gpt4free: the official g4f.dev browser client (https://g4f.dev/docs/client_js.html), imported at
//      runtime from the g4f.dev CDN (GPL-3.0, so it is never bundled). Anonymous g4f.space calls may get
//      402 "No cake credits"; the chain then reports that every option failed.
import { ProviderError, type ChatMessage, type Provider, type StreamEvent } from './chain';
import { defaultFetch, streamChatCompletion, type FetchLike } from './sse';
import { getPuter, puterProvider, type PuterLike } from './puter';

export const POLLINATIONS_URL = 'https://text.pollinations.ai/openai';
export const POLLINATIONS_MIN_INTERVAL_MS = 45_000;
export const G4F_CLIENT_URL = 'https://g4f.dev/dist/js/client.js';
export const MAX_REPLY_TOKENS = 1024;

export type KeyId = 'gemini' | 'groq' | 'openrouter';
export const KEY_IDS: readonly KeyId[] = ['gemini', 'groq', 'openrouter'];

export interface KeyMeta {
  readonly id: KeyId;
  readonly label: string;
  readonly url: string;
  readonly model: string;
  readonly keyUrl: string;
}

export const KEY_PROVIDERS: Readonly<Record<KeyId, KeyMeta>> = {
  gemini: {
    id: 'gemini',
    label: 'Google Gemini (your key)',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: 'gemini-3.5-flash-lite',
    keyUrl: 'https://aistudio.google.com/apikey',
  },
  groq: {
    id: 'groq',
    label: 'Groq (your key)',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'openai/gpt-oss-120b',
    keyUrl: 'https://console.groq.com/keys',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter (your key)',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'openrouter/free',
    keyUrl: 'https://openrouter.ai/keys',
  },
};

interface OpenAiConfig {
  readonly id: string;
  readonly label: string;
  readonly group: Provider['group'];
  readonly url: string;
  readonly model: string;
  readonly firstTokenMs: number;
  readonly minIntervalMs?: number;
  readonly getHeaders?: () => Readonly<Record<string, string>>;
  readonly fetchImpl?: FetchLike;
}

export function openAiProvider(c: OpenAiConfig): Provider {
  const fetchImpl = c.fetchImpl ?? defaultFetch;
  return {
    id: c.id,
    label: c.label,
    group: c.group,
    model: c.model,
    firstTokenMs: c.firstTokenMs,
    ...(c.minIntervalMs === undefined ? {} : { minIntervalMs: c.minIntervalMs }),
    async *run(messages, signal) {
      const headers = c.getHeaders?.() ?? {};
      yield* streamChatCompletion(fetchImpl, c.url, {
        signal,
        headers,
        body: { model: c.model, messages, max_tokens: MAX_REPLY_TOKENS },
      });
    },
  };
}

interface G4fChunk {
  choices?: { delta?: { content?: unknown }; message?: { content?: unknown } }[];
}
interface G4fClient {
  chat: { completions: { create(p: Record<string, unknown>): Promise<AsyncIterable<G4fChunk> | G4fChunk> } };
}
type G4fModule = { Client: new (options?: Record<string, unknown>) => G4fClient };

export type G4fLoader = () => Promise<G4fModule>;
const loadG4f: G4fLoader = () => import(/* @vite-ignore */ G4F_CLIENT_URL) as Promise<G4fModule>;

/** Last fallback: the official g4f.dev JS client with model "auto". */
export function g4fProvider(load: G4fLoader = loadG4f): Provider {
  return {
    id: 'g4f',
    label: 'gpt4free (g4f.dev client)',
    group: 'gpt4free',
    model: 'auto',
    firstTokenMs: 30_000,
    async *run(messages: readonly ChatMessage[], signal: AbortSignal): AsyncGenerator<StreamEvent, void, undefined> {
      let mod: G4fModule;
      try {
        mod = await load();
      } catch (error) {
        throw new ProviderError('The g4f.dev client could not be loaded', { cause: error });
      }
      const client = new mod.Client();
      let result: AsyncIterable<G4fChunk> | G4fChunk;
      try {
        result = await client.chat.completions.create({ model: 'auto', messages: [...messages], stream: true, signal });
      } catch (error) {
        const status = /\b(40[0-9]|42[0-9]|5\d\d)\b/.exec(error instanceof Error ? error.message : '')?.[1];
        throw new ProviderError(error instanceof Error ? error.message : 'g4f.dev error', {
          ...(status ? { status: Number(status) } : {}),
          cause: error,
        });
      }
      if (result && typeof (result as AsyncIterable<G4fChunk>)[Symbol.asyncIterator] === 'function') {
        for await (const chunk of result as AsyncIterable<G4fChunk>) {
          if (signal.aborted) return;
          const text = chunk.choices?.[0]?.delta?.content;
          if (typeof text === 'string' && text) yield { type: 'text', text };
          else yield { type: 'alive' };
        }
        return;
      }
      const text = (result as G4fChunk).choices?.[0]?.message?.content;
      if (typeof text === 'string' && text) yield { type: 'text', text };
    },
  };
}

export interface ChainOptions {
  readonly getKey: (id: KeyId) => string | undefined;
  readonly getPuter?: () => PuterLike | undefined;
  readonly fetchImpl?: FetchLike;
  readonly loadG4f?: G4fLoader;
}

/** Full chain in order: official free tiers, then the g4f.dev client last. */
export function createProviders(o: ChainOptions): Provider[] {
  const f = o.fetchImpl ? { fetchImpl: o.fetchImpl } : {};
  return [
    openAiProvider({
      id: 'pollinations',
      label: 'Pollinations (free)',
      group: 'free',
      url: POLLINATIONS_URL,
      model: 'openai',
      firstTokenMs: 50_000,
      minIntervalMs: POLLINATIONS_MIN_INTERVAL_MS,
      ...f,
    }),
    puterProvider(o.getPuter ?? getPuter),
    ...KEY_IDS.map(id => {
      const meta = KEY_PROVIDERS[id];
      return openAiProvider({
        id: meta.id,
        label: meta.label,
        group: 'byok',
        url: meta.url,
        model: meta.model,
        firstTokenMs: 15_000,
        ...f,
        getHeaders: () => {
          const key = o.getKey(id);
          if (!key) throw new ProviderError(`No ${meta.label} key`, { code: 'NEEDS_KEY' });
          return { Authorization: `Bearer ${key}` };
        },
      });
    }),
    g4fProvider(o.loadG4f),
  ];
}
