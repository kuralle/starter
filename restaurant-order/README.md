# Restaurant Order — a Kuralle **flow** template

An order-taking agent for "Kuralle Kitchen", built with [Kuralle](https://github.com/kuralle/kuralle-agents) **flows**. It's a port of [Pipecat's food-ordering example](https://github.com/pipecat-ai/pipecat-flows) onto Kuralle's typed flow primitives — with a real order-placement backend bolted on.

## The flow

```
kitchen_check ─▶ initial ─▶ choose_pizza ─┐
     │              │                       ├─▶ confirm ─(complete)─▶ place_order ─▶ end
     │              └────▶ choose_sushi ───┘      │
     └─(closed)─▶ closed                          └─(revise)─▶ initial
```

- **`kitchen_check`** — an `action` node: runs code (is the kitchen open?) with no user-facing reply, then transitions.
- **`initial`** — greets, branches to pizza or sushi based on which function the model calls.
- **`choose_pizza` / `choose_sushi`** — collect size+type / count+roll, then move to confirm carrying the order in flow state.
- **`confirm`** — reads the order back; `complete_order` moves on to `place_order`, `revise_order` loops back to `initial`.
- **`place_order`** — an `action` node: places the order with the kitchen backend and stores the receipt.
- **`end`** — sends the receipt (order number, total, ETA) as fixed text from code, so the model cannot alter it.

Procedure lives in the **graph** (`src/flow.ts`), not a giant prompt. Each node owns one step and returns its next transition from its tool results.

## Run it

```bash
npm install
cp .env.example .env   # add your OPENAI_API_KEY
npm run smoke          # a scripted live conversation through the flow
npm run dev            # start the SSE server on http://localhost:3140
```

The server exposes `POST /api/chat/sse` — point any Kuralle chat client (or the docs widget) at it.

> **Model note:** the flow picks a branch (pizza or sushi) from a function call, so it needs a model that calls tools reliably. The default is `gpt-6-luna`. To change it, set `OPENAI_MODEL` in `.env`.

## Make it yours

- **`src/flow.ts`** — the node graph. Add a node, change the branching, add a `collect` node for structured fields, attach more tools.
- **`lib/restaurant.ts`** — the backend the flow drives (`MENU`, `placeOrder`, `deliveryEstimate`, `isOpen`). Swap these for your real POS / kitchen / delivery API and the flow doesn't change.

See the [Flows guide](https://agents.kuralle.com/guides/flows) for the full node model.

## License

MIT
