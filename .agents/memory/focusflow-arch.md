---
name: FocusFlow architecture
description: Key patterns, conventions, and non-obvious decisions for the FocusFlow app.
---

## Local state for instant UI feedback
Dashboard uses `Set<string>` for `localCompleted` and `localHabits`, `Record<string, boolean>` for `quitStates`. These give immediate visual feedback without waiting for query invalidation. Mutations still fire in background for DB persistence.

## AI endpoints (smart mock)
`POST /api/coach/breakdown-chat` and `GET /api/coach/nudge/:userId` use keyword-based smart mock responses (no LLM dependency). Keyword matching covers: overwhelm, unclear, boredom, perfectionism, deadlines, energy peak. Ready to swap in Anthropic/OpenAI by wrapping these handlers.

## Task priority → UI mapping (frontend only, no DB columns needed)
- priority <= 1 → "· Quick win" (yellow/chart-2), 10 min, teal left border
- priority == 2 → "· Medium" (muted), 25 min, yellow left border
- priority >= 3 → "⚡ High effort" (coral/destructive), 45 min, coral left border

## TaskBreakdownDrawer flow
Conversational: shows AI question first (no API call) → user answers → `useChatBreakdown` mutation → result shows steps + "Start Timer" → `FocusTimer` overlay. Phase state: `asking | waiting | result | timer`.

## FocusTimer
SVG circle countdown. CIRCUMFERENCE = 2π×54 = ~339.3. strokeDashoffset = CIRCUMFERENCE × (1 - timeLeft/total). Rotate -90deg so progress starts at 12 o'clock.

**Why:** Avoids dependency on third-party animation libraries for the timer ring.
