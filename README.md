# Kuralle Starter Templates

Official starter templates for [Kuralle](https://github.com/kuralle/kuralle-agents) — the TypeScript framework for conversational AI agents.

You don't clone this repo directly. Scaffold a project with the CLI:

```bash
npm create kuralle-agents@latest my-app
```

It fetches the template you pick from this repo (via [giget](https://github.com/unjs/giget)), sets your project name, and prints the next steps.

## Templates

| Template | What it is |
| --- | --- |
| [`whatsapp-bot`](./whatsapp-bot) | Deployable WhatsApp bot — bring your own Cloud API number, window-safe outbound via engagement policies (a closed-window message can't leak), optional Redis. One support flow over @kuralle-agents/messaging-meta. |
| [`nextjs-chatbot`](./nextjs-chatbot) | A Next.js chat app wired to a Kuralle agent — streaming UI, thread history, and Postgres-ready persistence. |
| [`restaurant-order`](./restaurant-order) | An order-taking agent built with Kuralle flows — branching menu (pizza/sushi), confirmation loop, and order placement. Ported from Pipecat. |
| [`campus-bot`](./campus-bot) | University student-relationship assistant — triage across academic advising, financial aid, and wellbeing specialists. |
| [`cedar-health`](./cedar-health) | Multi-specialty clinic patient assistant — identity verification before any patient-specific tool, scheduling + triage. |
| [`chief-of-staff`](./chief-of-staff) | Chief-of-staff agent for one leader — strategic comms, pre-meeting briefs, and commitment tracking. |
| [`hearth-bot`](./hearth-bot) | B2C meal-kit subscription support — per-specialist tool scoping (retention vs box-issue vs general). |
| [`knowledge-worker`](./knowledge-worker) | Personal AI for a knowledge worker — triage to researcher / drafter / summarizer specialists over Notion + Linear. |
| [`ops-bot`](./ops-bot) | Internal IT/HR operations bot — a single agent over Okta / Notion / Linear tools. |

## How this repo is maintained

This repo is the source for the templates. Edit them here.

1. Change the template, then run `npm install`, `npm run typecheck`, and `npm run smoke` (or `npm run build` for `nextjs-chatbot`) in its folder.
2. Store the template's `.gitignore` as `_gitignore`. The CLI restores the name when it scaffolds a project.
3. Add new templates to `manifest.json`, which supplies the CLI's picker.
4. Push, then set `STARTER_REF` in [`create-kuralle-agents`](https://github.com/kuralle/kuralle-agents/tree/main/packages/create-kuralle-agents) to the new commit and release the CLI. New projects use the old commit until you do.

## License

MIT
