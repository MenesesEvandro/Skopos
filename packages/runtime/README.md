# @menesesevandro/skopos-runtime

Headless JavaScript runtime for Skopos components. Provides interactive behavior while respecting Skopos design philosophy: intent-driven, physics-integrated, and accessibility-first.

## Philosophy

- **Intent-Driven**: JS manages state attributes (`data-sk-state`, `aria-*`), CSS handles visual rendering
- **Physics-Integrated**: Respects `var(--ease-spring)` and duration variables from PhysicsEngine  
- **Accessibility-First**: ARIA compliance is mandatory, not optional
- **Zero Waste**: Tree-shakable modules, no framework dependencies

## Installation

```bash
npm install @menesesevandro/skopos-runtime
```

## Quick Start

```typescript
import { Skopos } from '@menesesevandro/skopos-runtime';

// Initialize runtime (loads manifest and physics)
await Skopos.init();

// Use components
const table = new Skopos.DataTable('#my-table', {
  sortable: true,
  selectable: 'multiple'
});

const modal = new Skopos.Overlay('#my-modal', {
  type: 'modal'
});

modal.open();

Skopos.notify('success', 'Welcome to Skopos!');
```

## Components

### DataTable

Interactive tables with sorting, selection, and pagination.

```typescript
import { DataTable } from '@menesesevandro/skopos-runtime/data-table';

const table = new DataTable('#my-table', {
  sortable: true,
  selectable: 'multiple', // 'none' | 'single' | 'multiple'
  pagination: { pageSize: 10 }
});
```

### Overlay

Modals, drawers, and sheets with focus trapping and scroll locking.

```typescript
import { Overlay } from '@menesesevandro/skopos-runtime/overlay';

const modal = new Overlay('#my-modal', {
  type: 'modal',
  closeOnEscape: true,
  closeOnBackdrop: true
});

modal.open();
modal.close();
```

### Toast

Notification system with queue management.

```typescript
import { notify } from '@menesesevandro/skopos-runtime/toast';

notify('success', 'Operation completed');
notify('error', 'Something went wrong', { duration: 5000 });
```

## License

MIT
