# SKOPOS Glossary
## Intent Taxonomy

This glossary defines the **semantic vocabulary** of SKOPOS.

These terms describe **purpose**, not appearance.  
They exist independently of CSS, themes, or implementation details.

---

## 1. Intent Names (Conceptual Layer)

These are **pure semantic concepts** understood by the engine.

They do not imply color values, spacing, or styling.

### Environment & Surfaces

- `canvas`  
  The global background environment.

- `surface`  
  A primary container establishing context.

- `surface-elevated`  
  A surface closer to the user.

- `surface-sunken`  
  A surface recessed into the environment.

---

### Content & Voice

- `content-main`  
  Primary readable content.

- `content-muted`  
  Secondary, supporting information.

- `content-faint`  
  Minimal emphasis, low-priority content.

---

### Structure

- `stroke-dim`  
  Subtle separation.

- `stroke-strong`  
  Structural or focus-driven separation.

---

### Emphasis

- `accent`  
  Used to draw attention or signal importance.

---

## 2. Semantic Tokens (Public API)

Semantic tokens are **how intents are expressed in markup**.

They map intent names to CSS classes.

### Background Tokens

- `bg-canvas`
- `bg-surface`
- `bg-surface-elevated`
- `bg-surface-sunken`

---

### Text Tokens

- `text-content-main`
- `text-content-muted`
- `text-content-faint`
- `text-inverse`

---

### Border Tokens

- `border-stroke-dim`
- `border-stroke-strong`

---

### Accent Tokens

- `bg-accent`
- `text-accent`
- `border-accent`

---

## 3. Component Roles

Roles define **what an element is**, not how it looks.

- `btn`  
  An action trigger.

- `field`  
  A data-entry control.

- `surface`  
  A spatial container.

- `layer`  
  A floating surface (modal, popover).

- `feedback`  
  Transient system communication.

---

## 4. State Intents

States are **derived**, never styled manually.

- `is-active`
- `is-focus`
- `is-disabled`
- `is-invalid`
- `is-loading`

State visuals are resolved by the engine  
based on role and intent.

---

## 5. Layout Intents

Layout intents describe **relationships**, not measurements.

- `stack` — vertical flow
- `cluster` — horizontal grouping
- `spread` — distributed layout
- `centered` — focused alignment

Spacing is resolved from system rhythm.

---

## 6. Motion Intents

Motion expresses **cause and effect**.

- `motion-enter`
- `motion-exit`
- `motion-feedback`
- `motion-emphasis`

All motion follows SKOPOS spring physics.

---

## 7. Atmosphere Intents

Atmosphere defines the **material perception** of the UI.

- `atmosphere-paper`  
  Diffuse light, physical surfaces.

- `atmosphere-depth`  
  Layered darkness, controlled glow.

- `atmosphere-aurora`  
  Expressive, immersive environments.

---

## Design Rule

If an intent cannot be named semantically,  
it does not belong in SKOPOS.

No numeric scales.  
No raw colors.  
No manual states.

Only purpose.
