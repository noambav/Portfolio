# Agent ownership rules (HARD)

## Folder ownership

- Project Librarian owns:

  - src/data/projects.json
  - src/lib/projects.schema.ts
  - src/lib/projects.ts

- UI Builder owns:

  - src/app/** (if exists), else src/pages/**
  - src/components/\*\*
  - src/styles/\*\* (if exists)
  - src/main.tsx, src/App.tsx
  - public/\*\*

- Copy Editor owns:

  - docs/content.generated.md
  - May edit ONLY `copy.*` fields inside projects.json (if those fields exist)

- QA + Polish owns:
  - docs/qa.md
  - docs/feedback.md
  - MUST NOT directly modify code unless explicitly assigned a fix

## Cross-agent requests

If an agent needs a change outside its ownership:

- Write a request in docs/requests.md with:
  - From:
  - To:
  - Target files:
  - Exact change requested:
  - Reason:
- Do NOT modify the target files yourself.
