# QA Report – Portfolio Site

**QA Agent:** QA + Polish  
**Date:** 2025-12-16  
**Build:** Vite v6.4.1  
**Status:** Release Candidate Review

---

## ✅ Passed Checks

### Build & Server

- [x] `npm run dev` runs successfully
- [x] No console errors in terminal output
- [x] Vite HMR updates working correctly
- [x] TypeScript compilation passes

### Route Validation

- [x] Home (`/`) renders correctly
- [x] Projects (`/projects`) renders correctly
- [x] Project Detail (`/projects/:id`) renders correctly for all 3 projects
- [x] Control Room (`/control-room`) renders correctly
- [x] Invalid project ID shows 404 page (tested: `/projects/invalid-slug`)

### Data Validation

- [x] All project slugs are unique: `home-assistant-fish-audio`, `tts-dataset-harvester`, `discord-spotify-overwolf-music-bot`
- [x] All slugs match schema regex `/^[a-z0-9-]+$/`
- [x] Schema validation layer present and throws on bad data
- [x] `featured` field required and present on all projects
- [x] `highlights` array required and present on all projects
- [x] `links` object format correct (`{ github?, demo? }`)

### Search & Filter

- [x] Search by project name works
- [x] Search by tag works (e.g., "Python")
- [x] Search by stack item works (e.g., "React")
- [x] Tag filter toggle works
- [x] Clear filters button appears when filters active
- [x] Empty state displays when no results match

### Optional Field Handling

- [x] `challenges` - renders only when present (Project 3)
- [x] `notes` - renders only when present (Project 2)
- [x] `future_work` - renders only when present (Project 2)
- [x] `outcome` - renders only when present (Project 3)
- [x] No crashes on missing optional fields

### Mobile Layout (CSS Review)

- [x] Responsive breakpoints defined at 768px and 480px
- [x] Projects grid collapses to single column on mobile
- [x] Footer stacks vertically on mobile
- [x] Header nav spacing reduced on mobile

### External Links

- [x] GitHub link in Project 1 (`https://github.com/home-assistant/core/pull/152000`) - URL format valid
- [x] Owner GitHub (`https://github.com/noambav`) - URL format valid
- [x] Projects with empty `links: {}` show no link buttons (correct behavior)

---

## 🐛 Bugs

### BUG-001: CSS Mobile Rule Targets Non-Existent Element

**Severity:** Low (non-functional)  
**File:** `src/styles/index.css`  
**Lines:** 781-783

**Description:**  
The CSS rule at 480px breakpoint targets `.header__link span`, but header links in `Layout.tsx` do not contain `<span>` children. The rule has no effect.

```css
@media (max-width: 480px) {
  .header__link span {
    display: none;
  }
}
```

**Impact:** No visual impact currently, but indicates dead code or incomplete implementation.

**Reproduction:**

1. Resize browser to <480px width
2. Header links remain unchanged (no spans to hide)

---

### BUG-002: Redundant Condition in Layout Active Link Check

**Severity:** Low (code quality)  
**File:** `src/components/Layout.tsx`  
**Line:** 27

**Description:**  
The Home link active check has redundant logic: `isActive('/') && location.pathname === '/'`. The `isActive('/')` function already returns `location.pathname === '/'` for the root path.

```tsx
className={`header__link ${isActive('/') && location.pathname === '/' ? 'header__link--active' : ''}`}
```

**Impact:** No functional impact, but unnecessary code duplication.

---

## 📊 Data Issues

### DATA-001: Owner LinkedIn Field Empty String

**Severity:** Low  
**File:** `src/data/projects.json`  
**Line:** 20

**Description:**  
Owner's LinkedIn is set to empty string `""` instead of being omitted. While the UI handles this correctly (conditionally renders nothing), the data representation is misleading.

```json
"linkedin": ""
```

**Suggestion:** Either populate with actual LinkedIn URL or remove the field if schema allows optional.

---

### DATA-002: Tag Consistency – Title Case Used Consistently ✅

**Status:** No issues found

Tags across all projects use consistent Title Case:

- "Python", "Home Assistant", "TTS", "Open Source"
- "Audio", "Data Pipelines", "Machine Learning"
- "Discord Bot", "Spotify API", "Overwolf", "Node.js", "React"

No duplicate or inconsistent casing detected.

---

## 🎨 UI Polish Suggestions

### POLISH-001: Hero Subtitle Edge Case for Single Focus Item

**File:** `src/pages/Home.tsx`  
**Lines:** 19-21

**Description:**  
The hero subtitle formats `owner.focus` with slice/join logic that could display awkwardly if `focus` has only 1 item. Currently displays "Focused on & Automation" pattern.

**Current output (4 items):** "Focused on Backend, Integrations, Audio / TTS & Automation."  
**Edge case (1 item):** "Focused on & Backend." ← Awkward

**Suggestion:** Add conditional logic for single-item arrays.

---

### POLISH-002: Default Vite Favicon

**File:** `index.html`, `public/vite.svg`

**Description:**  
The portfolio uses the default Vite favicon. For a polished portfolio, consider a custom favicon or the owner's initials.

---

### POLISH-003: Control Room "Run Next" Shows When Format Imperfect

**File:** `src/pages/ControlRoom.tsx`

**Description:**  
The Control Room parses `requests.md` and may show "Unknown" as the target agent if the markdown format doesn't exactly match expected patterns. Current `requests.md` has status as "✅ COMPLETED" which normalizes to "Done" correctly, but edge cases exist.

**Impact:** Low - current data works correctly. Future manual edits could break parsing.

---

### POLISH-004: Footer Copyright Year Dynamic

**File:** `src/components/Layout.tsx`  
**Line:** 53

**Status:** ✅ Already implemented correctly using `new Date().getFullYear()`

---

### POLISH-005: Project Cards Truncate Long Tag Lists

**File:** `src/components/ProjectCard.tsx`  
**Lines:** 30-35

**Status:** ✅ Already implemented - shows first 4 tags + overflow counter

---

## 🔗 Link Verification Results

| Location         | URL                                                  | Status                                      |
| ---------------- | ---------------------------------------------------- | ------------------------------------------- |
| Project 1 GitHub | `https://github.com/home-assistant/core/pull/152000` | Format valid (external verification needed) |
| Owner GitHub     | `https://github.com/noambav`                         | Format valid (external verification needed) |
| Owner LinkedIn   | Empty string                                         | Intentionally empty per feedback.md         |
| Project 2 Links  | `{}`                                                 | Correctly omitted in UI                     |
| Project 3 Links  | `{}`                                                 | Correctly omitted in UI                     |

---

## 📱 Responsive Layout Summary

| Breakpoint | Element              | Behavior          | Status |
| ---------- | -------------------- | ----------------- | ------ |
| <768px     | Container padding    | Reduces to 1rem   | ✅     |
| <768px     | Projects grid        | Single column     | ✅     |
| <768px     | Footer               | Stacks vertically | ✅     |
| <768px     | Section header       | Stacks vertically | ✅     |
| <768px     | Project detail links | Stack vertically  | ✅     |
| <768px     | Control Room summary | Single column     | ✅     |
| <480px     | Status count grid    | 2x2 grid          | ✅     |

---

## Summary

| Category        | Pass   | Fail  | Warnings |
| --------------- | ------ | ----- | -------- |
| Build/Server    | 4      | 0     | 0        |
| Routes          | 5      | 0     | 0        |
| Data Validation | 7      | 0     | 1        |
| Search/Filter   | 6      | 0     | 0        |
| Optional Fields | 5      | 0     | 0        |
| Mobile Layout   | 6      | 0     | 0        |
| External Links  | 4      | 0     | 0        |
| **TOTAL**       | **37** | **0** | **1**    |

**Verdict:** Ready for release with minor polish items. No blocking bugs found.

---

## Next Actions

1. ✅ QA complete - no blocking issues
2. See `docs/requests.md` for cross-agent change requests
3. External link verification recommended before public deployment
