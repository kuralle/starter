# @kuralle-templates/nextjs-chatbot

A lean Next.js chat UI wired to an in-process **Kuralle** agent. Scaffold it, set one API key, run, chat.

Built from the [Vercel AI Chatbot](https://github.com/vercel/ai-chatbot) UI — stripped of auth, Drizzle ORM, Redis, Blob storage, artifacts, and resumable streams. Kuralle is the brain; the polished chat UI is the star.

## Quick start

```bash
npm create kuralle-agents@latest my-app -- --template nextjs-chatbot
cd my-app
npm install
cp .env.example .env
# Add OPENAI_API_KEY to .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

| Layer | Location |
|-------|----------|
| Chat UI | `components/chat/` — messages, input, sidebar history |
| API routes | `app/(chat)/api/` — chat, history, thread load/delete |
| Kuralle agent | `lib/kuralle/agent.ts` — `defineAgent` + `createRuntime` |
| Native stream | `harnessToUIMessageStream` from `@kuralle-agents/core` — drives `useChat` with zero bridge |

On each message, the route calls `runtime.run({ sessionId, input, userId })` where `sessionId` is the chat id from the UI. The turn's events are streamed straight to the client as a native AI SDK `UIMessageStream` via `harnessToUIMessageStream(handle.events)`, with no bridge code to maintain. Threads are persisted in Kuralle `SessionStore` (in-memory by default, PostgreSQL when `POSTGRES_URL` is set).

The sidebar loads `GET /api/history` (scoped by an anonymous cookie user id). Reopening a thread loads `GET /api/chat/[id]` and hydrates the chat UI.

## Customize the agent

Edit `lib/kuralle/agent.ts`:

```typescript
import { defineAgent, createRuntime, MemoryStore } from "@kuralle-agents/core";
import { openai } from "@ai-sdk/openai";

export const chatAgent = defineAgent({
  id: "chat-assistant",
  instructions: "Your system prompt here",
  model: openai("gpt-6-luna"),
});

export const runtime = createRuntime({
  agents: [chatAgent],
  defaultAgentId: chatAgent.id,
  sessionStore: new MemoryStore(),
});
```

See the [Kuralle guides](https://agents.kuralle.com/guides/agents) for tools, flows, routing, and handoffs.

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm start          # start production server
npm run typecheck  # tsc --noEmit
```

## What was removed

- NextAuth / guest login
- Drizzle + custom Postgres schema (messages, votes, documents)
- Vercel Blob file uploads
- Artifacts / canvas panel
- Redis resumable streams
- BotID, geo/IP rate limiting, AI Gateway entitlements
- Telemetry / OpenTelemetry instrumentation

Thread history uses **Kuralle `SessionStore` only** — no separate ORM or chat tables.

## Environment

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key for the agent model |
| `OPENAI_MODEL` | No | Model id (default: `gpt-6-luna`) |
| `POSTGRES_URL` | No | PostgreSQL connection string. When set, uses `@kuralle-agents/postgres-store` for durable threads across server restarts. When unset, uses in-memory `MemoryStore` (per process). |

### Anonymous user scoping

There is no auth. A stable `kuralle-user-id` HTTP-only cookie scopes `SessionStore.list(userId)` so the sidebar only shows threads for this browser.
