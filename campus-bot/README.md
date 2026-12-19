# campus-bot

A university student assistant built with [Kuralle](https://github.com/kuralle/kuralle-agents). A coordinator routes each student to one of four specialists. Course add/drop runs as a flow, so code, not the model, applies the term deadlines.

## What it does

- **academic-advisor**: degree planning, GPA questions, course selection
- **financial-aid**: aid packages, SAP, payment plans, scholarships
- **wellbeing**: counseling and crisis support. Gives the Campus Care Line (1-800-555-CARE) for distress signals
- **add-drop-flow**: collects the course and the action, checks the current term week, then gives the matching answer (clean drop, drop with a W, window closed, late add)

Handoffs are sticky: after a transfer, later turns stay with that specialist. Each specialist has routes to the others, so the student can change topic at any point.

Mock data for two students:
- `s_001` Maya Tan: junior, CS, GPA 3.42, good standing
- `s_002` Jordan Park: sophomore, undeclared, GPA 1.78, SAP warning

## Run it

```bash
npm install
cp .env.example .env   # add your OPENAI_API_KEY
npm run smoke          # a scripted live conversation
npm run dev            # start the server on http://localhost:3110
```

Endpoints:
- `GET /`: agent list and status
- `GET /health`: health check
- `POST /api/chat/sse`: Server-Sent Events

```bash
curl -N -X POST http://localhost:3110/api/chat/sse \
  -H 'content-type: application/json' \
  -d '{"message":"I am s_001. What is my GPA?","sessionId":"smoke-1","userId":"s_001"}'
```

The coordinator remembers facts about a student across sessions when you pass a `userId`. Facts are kept in memory until you configure a store. See the [memory guide](https://agents.kuralle.com/guides/memory).

Other prompts to try:
- `"What aid do I have?"`: moves to financial-aid
- `"Drop CS 351 for me"`: starts the add/drop flow
- `"I've been feeling really overwhelmed"`: moves to wellbeing, which gives the Care Line
- `"I'm s_002. Am I in trouble academically?"`: academic-advisor, with an offer to book a meeting

## Files

```
src/
├── agents.ts      coordinator, specialists, and the add/drop flow
├── tools.ts       tools and mock student, enrollment, and aid data
├── knowledge.ts   loads the three .md documents below
├── server.ts      Hono server
└── smoke.ts       scripted live conversation
knowledge/
├── academic-policies.md
├── financial-aid.md
└── wellbeing-resources.md
```

## Before you go live

- Replace the mock data in `src/tools.ts` with reads from your student information system.
- Replace `currentWeek()` with a real term-calendar lookup.
- Replace the crisis numbers with your campus's actual numbers.
- Add authentication, and take the student ID from the session, not from the message.
