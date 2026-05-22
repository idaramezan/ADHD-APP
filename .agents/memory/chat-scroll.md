---
name: Chat scroll pattern
description: How to structure chat UIs so the message area scrolls correctly without options/input covering messages.
---

## The pattern
```jsx
<div className="flex flex-col h-[100dvh]">
  <header className="shrink-0" />
  <div ref={messagesRef} className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
    {/* messages */}
  </div>
  <div className="shrink-0 border-t"> {/* input/options — NOT absolute */}
    {/* buttons or textarea */}
  </div>
</div>
```

## What NOT to do
`position: absolute; bottom: 0` on the input panel — it overlays the scroll area, hiding the last message behind the input. Even `pb-32` padding doesn't reliably fix it because `ScrollArea` from shadcn doesn't expose the inner viewport element through a standard ref.

**Why:** Discovered when OnboardingChat and GoalSetupChat had options panel covering last AI message.

**How to apply:** Every chat-style page with a bottom input or options panel should use this flex column pattern, not absolute positioning.
