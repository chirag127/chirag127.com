import { describe, expect, it } from 'vitest';
import { runChain, type ChatMessage, type Provider } from '../../src/features/ai/chain.ts';
import { buildMessages, buildSystemPrompt, retrieve, type ContextRecord } from '../../src/features/ai/context.ts';
import { createProviders, g4fProvider } from '../../src/features/ai/providers.ts';

const RECORDS: ContextRecord[] = [
  { id: 'profile', title: 'Chirag Singhal', url: '/me/', text: 'Backend and applied AI engineer.' },
  { id: 'p1', title: 'Project: rag-lens', url: '/work/projects/', text: 'Hybrid RAG with BM25 and LanceDB.' },
  { id: 'p2', title: 'Gear', url: '/me/gear/', text: 'VS Code and PowerShell.' },
];

describe('digital twin context', () => {
  it('always puts the profile first and ranks by overlap', () => {
    const r = retrieve(RECORDS, 'Tell me about RAG and LanceDB');
    expect(r.map(x => x.id)).toEqual(['profile', 'p1']);
  });

  it('builds a grounded system prompt and trims history', () => {
    const s = buildSystemPrompt(RECORDS);
    expect(s).toContain('<facts>');
    expect(s).toMatch(/Do not share phone numbers/);
    const history: ChatMessage[] = Array.from({ length: 20 }, (_, i) => ({
      role: i % 2 ? 'assistant' : 'user',
      content: `m${i}`,
    }));
    const m = buildMessages(s, history);
    expect(m[0]?.role).toBe('system');
    expect(m).toHaveLength(11);
  });
});

describe('provider order', () => {
  it('puts official free tiers first and the g4f.dev client last', () => {
    const ids = createProviders({ getKey: () => undefined }).map(p => p.id);
    expect(ids).toEqual(['pollinations', 'puter', 'gemini', 'groq', 'openrouter', 'g4f']);
  });

  it('falls through to the g4f.dev client when the free tiers fail', async () => {
    const failing: Provider = {
      id: 'free',
      label: 'Free',
      group: 'free',
      firstTokenMs: 1000,
      // eslint-disable-next-line require-yield
      async *run() {
        throw new TypeError('network');
      },
    };
    const g4f = g4fProvider(async () => ({
      Client: class {
        chat = {
          completions: {
            create: async () =>
              (async function* () {
                yield { choices: [{ delta: { content: 'Hello' } }] };
              })(),
          },
        };
      },
    }));
    let text = '';
    const result = await runChain({
      providers: [failing, g4f],
      messages: [{ role: 'user', content: 'hi' }],
      storage: null,
      onState: () => undefined,
      onText: (_p, t) => (text += t),
    });
    expect(result.ok).toBe(true);
    expect(text).toBe('Hello');
  });

  it('reports a failure when the g4f.dev client cannot load', async () => {
    const result = await runChain({
      providers: [g4fProvider(async () => Promise.reject(new Error('blocked')))],
      messages: [{ role: 'user', content: 'hi' }],
      storage: null,
      onState: () => undefined,
      onText: () => undefined,
    });
    expect(result.ok).toBe(false);
  });
});
