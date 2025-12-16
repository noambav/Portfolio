# Cross-Agent Requests

---

## Request #1: Project Infrastructure Setup

From: Project Librarian
To: UI Builder
Status: Done

### Resolution:

- Created `package.json` with Vite + React + TypeScript
- Created `tsconfig.json` with all required settings
- Added `zod` as a dependency
- Added `resolveJsonModule` and other required settings

---

## Request #2: Add Featured Flag to Project Data

From: UI Builder
To: Project Librarian
Status: Done

### Resolution:

Added `featured: true` and `priority` to all three projects:

- `home-assistant-fish-audio`: featured=true, priority=1
- `tts-dataset-harvester`: featured=true, priority=2
- `discord-spotify-overwolf-music-bot`: featured=true, priority=3

**Note:** All current projects are marked featured. When more projects are added, this can be revisited.

Schema now requires `featured: boolean` explicitly (no default) to prevent ambiguity.

---

## Request #3: Add Project Links to Data

From: UI Builder
To: Project Librarian
Status: Done

### Resolution:

Added `links: { github?, demo? }` object to all projects:

- `home-assistant-fish-audio`: `{ github: "https://github.com/home-assistant/core/pull/152000" }`
- `tts-dataset-harvester`: `{}` (no public repo)
- `discord-spotify-overwolf-music-bot`: `{}` (no public repo)

Schema normalized to canonical `{ github?: string, demo?: string }` format.

Helper functions added to `projects.ts`:

- `hasGithubLink(project)`
- `hasDemoLink(project)`
- `hasAnyLinks(project)`

---

## Data Contract Stabilization (2025-12-16)

**From:** Project Librarian  
**To:** UI Builder  
**Status:** ✅ COMPLETED

### Summary of Changes

The data contract has been stabilized. UI fallbacks can now be removed.

#### Routing Key

- **Decision:** `id` is the canonical routing key
- IDs are slug-format (lowercase alphanumeric + hyphens)
- Schema enforces: `/^[a-z0-9-]+$/`
- Use `getProjectBySlug(id)` for routing

#### Normalized Fields

| Field         | Status   | Notes                                            |
| ------------- | -------- | ------------------------------------------------ |
| `id`          | Required | Routing key, slug format                         |
| `highlights`  | Required | Canonical field for bullet points (was `impact`) |
| `links`       | Required | Object format: `{ github?, demo? }`              |
| `featured`    | Required | Boolean, no default - must be explicit           |
| `priority`    | Optional | Number for featured sort order                   |
| `challenges`  | Optional | Array of strings                                 |
| `notes`       | Optional | Array of strings                                 |
| `future_work` | Optional | Array of strings                                 |
| `outcome`     | Optional | Array of strings                                 |

#### Breaking Changes for UI

1. **`impact` → `highlights`**: Renamed for clarity. UI must use `project.highlights`.
2. **`links` format**: Now `{ github?, demo? }` object, not array. Use helper functions.
3. **`featured` required**: No default value. All projects now have explicit `featured: true/false`.

#### UI Can Now Remove Fallbacks For:

- Featured projects selection (use `getFeaturedProjects()`)
- Highlights/bullet points (use `project.highlights`)
- Link rendering (use `hasGithubLink()`, `hasDemoLink()`, `hasAnyLinks()`)
- Slug routing (use `project.id` directly)

---

## Request #5: Remove Dead CSS Rule (QA-BUG-001)

From: QA + Polish
To: UI Builder
Status: Done

Resolution: Removed the dead CSS rule targeting `.header__link span` (Option 1).

---

## Request #6: Fix Redundant Active Link Check (QA-BUG-002)

From: QA + Polish
To: UI Builder
Status: Done

Resolution: Simplified Home link active check to use `isActive('/')` only.

---

## Request #7: Clean Up Empty LinkedIn String (QA-DATA-001)

From: QA + Polish
To: Project Librarian
Status: Done

Resolution: Removed empty `linkedin: ""` field from owner links (Option A). Schema already defines `linkedin` as optional, so omitting it is valid and cleaner.

**Target files:** `src/data/projects.json`

**Exact change requested:**
Line 20 - Owner's LinkedIn should be removed if empty rather than set to empty string:

```json
// Current:
"links": {
  "github": "https://github.com/noambav",
  "linkedin": ""
}

// Option A - Remove empty field:
"links": {
  "github": "https://github.com/noambav"
}

// Option B - Add actual LinkedIn URL if available:
"links": {
  "github": "https://github.com/noambav",
  "linkedin": "https://linkedin.com/in/actual-profile"
}
```

**Reason:**
Empty string `""` is misleading in data. The UI handles it correctly (conditional render), but data should be clean. If no LinkedIn exists, omit the field.

**Note:** Check if schema allows optional `linkedin` field. If not, schema may need update first.

---

## Request #8: Hero Subtitle Edge Case Fix (QA-POLISH-001)

From: QA + Polish
To: UI Builder
Status: Done

Resolution: Added conditional handling for single-item focus arrays in hero subtitle.

---
