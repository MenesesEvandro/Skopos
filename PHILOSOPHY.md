# SKOPOS Design Philosophy

## Purpose before appearance

User interfaces are not built from styles.  
They emerge from **intent**.

SKOPOS is a design compiler where **purpose is the primitive** —  
and visual form is a resolved outcome.

---

## Core Principles

### 1. Intent > Implementation

**Do not describe _how_. Declare _what_.**

```css
/* ❌ Implementation-first (utility-driven) */
.bg-blue-600.dark:bg-blue-500.hover:bg-blue-700

/* ✅ Intent-first (SKOPOS) */
.bg-main
```

SKOPOS understands:

- What “main” represents in the visual hierarchy
- How that intent adapts to different environments
- How interaction states should behave

The developer defines the goal.
The system resolves the execution.

### 2. Light Mode Is the Source of Truth

Every color is defined once, in light mode.
Dark mode is derived, never duplicated.

Why this matters:

- Eliminates redundancy
- Guarantees systemic consistency
- Reduces cognitive load
- Makes theming deterministic

Dark mode is not a second theme. It is a **perceptual transformation**.

### 3. Automatic Dark Mode by Design

Dark mode in SKOPOS is computed by default, not handcrafted.

The system derives dark environments automatically using perceptual rules.
Manual overrides are intentionally discouraged, but may exist as a last-resort
mechanism for edge cases where intent cannot be fully resolved algorithmically.

**Algorithm (OKLCH):**

```
L_dark = (1 - L_light) + 0.05
C_dark = C_light × 0.85  (slightly desaturated)
H_dark = H_light         (hue preserved)
```

This ensures:

- Perceptual uniformity
- Proper contrast ratios
- Hue identity preservation

#### 3.1 Dark Mode Overrides (Exceptional)

SKOPOS prioritizes automatic dark mode derivation.

However, the system acknowledges that rare visual or brand constraints
may require explicit intervention.

Future versions may expose a controlled `darkModeOverride` mechanism:

- Disabled by default
- Explicitly opt-in
- Scoped to specific intents, not arbitrary selectors

Overrides exist to serve intent — not to replace the system.

### 4. OKLCH Is Mandatory

All internal processing uses **OKLCH** (Oklab Lightness, Chroma, Hue).

**Why not HSL/RGB?**

- HSL is NOT perceptually uniform
- "50% lightness" in HSL varies wildly by hue
- Manual compensation becomes inevitable

OKLCH allows SKOPOS to reason about color as humans perceive it, not as machines encode it.

### 5. Zero Manual States

Developers should not manually style interaction states.

Avoid authoring:

- `:hover`
- `:focus`
- `:active`
- `:disabled`
- `:invalid`

SKOPOS infers states from:

- element role
- intent
- interaction context

States are **semantic outcomes**, not style instructions.

### 6. Spring Physics

Motion in SKOPOS is governed by spring dynamics, not fixed durations.

```css
--SKOPOS-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
```

**Why springs?**

- Match physical reality
- Feel more natural
- Create consistent motion language

Motion communicates intent.
Physics makes it believable.

### 7. Atmosphere Is a Material System

SKOPOS doesn't think in "color palettes". It thinks in **materials**:

| Mode  | Material                                |
| ----- | --------------------------------------- |
| Light | Paper, diffuse light, projected shadows |
| Dark  | Aurora, depth, glow, controlled noise   |

This creates distinct visual experiences, not just color inversions.

---

## What SKOPOS Is

- An intent-driven design compiler
- A perceptual color system
- A semantic API for UI purpose

## What SKOPOS Is Not

- A utility-first CSS toolkit
- A collection of low-level classes
- A pixel-control framework

---

## The SKOPOS Promise

1. **Fewer classes** than utility-first frameworks
2. **No manual dark mode maintenance**
3. **Accessibility by design**
4. **Consistent motion behavior**
5. **Material-based atmosphere**

---

_SKOPOS is not about controlling pixels. It's about declaring intent and letting the system think._
