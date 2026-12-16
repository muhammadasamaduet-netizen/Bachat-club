# Architecture & Product Decisions

## 1. Tier Basis & Sample Deal Alignment
- **Decision**: Default `tier_basis` is `'units'`. The sample Cooking Oil 5L deal uses `'units'` with each participant's quantity set to `1` in seed data so unit counts and participant counts align 1:1.
- **Alternatives**: Using `'participants'` for all deals.
- **Reason**: Unit-based tiers incentivize larger household commitments while still supporting participant-based deals per-deal when needed.

## 2. Secondary Text Accessibility Token
- **Decision**: Use `#5B6660` for secondary body text (< 18px) on `#FAFAF7` and `#FFFFFF`, keeping `#77817B` strictly for decorative borders/icons/muted non-essential elements.
- **Alternatives**: Using `#77817B` everywhere.
- **Reason**: `#77817B` on `#FAFAF7` has a contrast ratio of ~3.8:1, failing WCAG AA (4.5:1) for normal text. `#5B6660` achieves > 5.4:1.

## 3. Demo Mode State & Realtime Simulation
- **Decision**: Implement `DemoProvider` backed by `localStorage` + in-memory cache, with `BroadcastChannel("bachat-club-demo")` for cross-tab realtime simulation.
- **Alternatives**: Purely in-memory state (lost on reload) or requiring a local Supabase instance.
- **Reason**: Zero-config evaluation requires persistence across page reloads and multi-tab realtime demonstration without credentials.

## 4. Product Imagery in Demo Mode
- **Decision**: Use clean, self-generated SVG/data-URI or local static placeholder illustrations in `public/images/` clearly marked as sample visuals, rendered via `next/image`.
- **Alternatives**: Hotlinking external stock photos.
- **Reason**: Avoids broken external links, licensing issues, and ensures fast local loading.
