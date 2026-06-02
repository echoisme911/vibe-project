# Product Experience and UI Upgrade Design

Date: 2026-06-02

## Goal

Upgrade Vibe Studio from a working generation demo into a more mature creation product while preserving the current visual language. The work should improve the existing desktop experience around generation results, playback, saving, refinement, and library management without introducing a new aesthetic direction.

## Non-Goals

- Do not redesign the brand, color system, typography, navigation model, or overall page personality.
- Do not prioritize mobile-specific layout changes in this cycle.
- Do not introduce a large project-management workspace, batch editing system, or unrelated library overhaul.
- Do not replace the current chat-first generation flow.

## Recommended Scope

Use an experience-closure upgrade centered on the path:

1. User generates music.
2. The assistant returns one or more versions.
3. User compares versions, plays them, and understands their status.
4. User saves, favorites, downloads, or chooses a version.
5. User continues refining from the chosen version.
6. Saved tracks feel organized and manageable in Songs.

This scope has the highest product impact because it improves the moment where users decide whether the generation is useful and what to do next.

## Product Experience Design

### Generation Result Group

When a response contains multiple generated tracks, present them as one result group rather than unrelated track cards. The group should include:

- A compact result header with generation status, creation context, and version count.
- Clear labels such as `Version A` and `Version B`.
- A/B cards that keep the existing TrackCard visual style but make comparison easier.
- One obvious primary action per version: choose/save the version.
- Secondary actions: play, favorite, download, copy prompt, and continue editing.
- A locked or confirmed state after the user chooses a version.

The selected version should be visually clear without dramatically changing the card aesthetic. Use existing border, surface, and accent patterns.

### Track Actions

Track actions should feel consistent across chat results, Songs, and project detail pages:

- Play and pause remain immediate and visible.
- Favorite toggles should be available wherever a playable track appears.
- Download should show a loading/disabled state and explain when media is not ready.
- Continue/edit should expose refinement options in plain product language.
- Destructive actions should remain behind confirmation.

### Continue Refinement

Continue refinement should help users understand the next creative step. Keep the existing prompt-drafting behavior, but group options into clear intent categories:

- Make a close variation.
- Adjust style or energy.
- Change vocals or lyrics.
- Extend or rework arrangement.

Each option should produce a high-quality draft prompt based on the selected track. The UI should make it clear that the user is continuing from the current version, not starting from scratch.

### Songs Library

Songs should feel like a usable asset library while keeping the current restrained layout:

- Fix corrupted Chinese labels and user-facing strings.
- Make current playback state more visible in rows.
- Keep filters for all, favorites, recent, vocal, and instrumental.
- Keep search, but ensure empty states guide the user toward creating or clearing search.
- Align row actions with TrackCard actions.
- Preserve compact density and current visual rhythm.

### Global Feedback

The same state should read the same way across the product:

- Generating: show progress or skeleton with concise production language.
- Preparing audio: disable play/download and show a clear status.
- Playback failure: show local error text and a retry path where possible.
- Save success: confirm that the track was saved to Songs.
- Already selected: make the chosen version obvious and prevent accidental duplicate saves.

## UI Direction

Preserve the existing product look:

- Keep the current warm accent, soft surfaces, rounded cards, subtle borders, and Lucide icon language.
- Improve hierarchy through spacing, labels, state badges, and action grouping rather than new colors or decorative effects.
- Keep cards at the current radius scale and avoid nested-card-heavy layouts.
- Prefer compact, professional desktop layouts over landing-page-style presentation.
- Maintain accessible touch/click targets for buttons even though mobile layout is out of scope.

## Component Boundaries

The implementation should likely introduce or refine small, focused components rather than expanding one large component:

- `ResultGroup` or equivalent: owns multi-version result presentation and selected-version state display.
- `TrackCard`: keeps reusable per-track playback, waveform, actions, and metadata.
- `TrackActions`: standardizes copy, favorite, download, continue, and delete affordances.
- Songs row component: aligns library-specific row behavior with shared track actions.
- Refinement option helper: maps user-facing refinement intents to prompt drafts.

Existing stores and player behavior should remain the source of truth:

- `chatStore` keeps message-level generated versions and selected track id.
- `tracksStore` keeps saved library tracks and liked state.
- `player` keeps global current track, playback, progress, and errors.

## Error Handling

- If media is expired or unavailable, play/download should attempt refresh before failing.
- If refresh fails, show a specific toast or inline message.
- If a version is already selected, choosing another should be blocked in this cycle unless a future design explicitly supports changing the primary version.
- If saving succeeds, update the selected state and library consistently.
- If saving fails, leave the result group unselected and explain the failure.

## Testing and Verification

Use focused verification for the upgraded path:

- Multi-version chat result renders as a grouped result with Version A/B labels.
- User can play each version and see the active playback state.
- User can choose one version and see the selected/locked state.
- Chosen version is added to Songs once.
- Favorite state remains consistent between result cards and Songs.
- Continue refinement fills or routes a usable prompt.
- Songs filters and search still work after UI changes.
- Build and typecheck pass.

## Acceptance Criteria

- The product feels more complete without looking like a redesign.
- Generated results clearly communicate comparison, playback, saving, and next-step actions.
- Songs feels like a maintained library rather than a raw list.
- User-facing copy has no corrupted text in the touched surfaces.
- Desktop layout remains polished at common widths.
- The implementation stays scoped to the generation result and library experience.
