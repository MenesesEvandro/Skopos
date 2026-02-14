(() => {
  const root = document.documentElement;
  const MODE_ATTR = 'data-mode';
  const THEME_ATTR = 'data-theme';
  const MODE_KEY = 'skopos-docs-mode';
  const THEME_KEY = 'skopos-docs-theme';
  const overlayControllers = new Map();
  let runtimeModule = null;
  let fallbackToastCounter = 0;
  const fallbackToastContainers = new Map();

  const modeToggles = () => Array.from(document.querySelectorAll('[data-doc-mode-toggle]'));
  const themeSelects = () => Array.from(document.querySelectorAll('[data-doc-theme-select]'));

  const readStorage = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const writeStorage = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  };

  const applyMode = (mode) => {
    const next = mode === 'dark' ? 'dark' : 'light';
    root.setAttribute(MODE_ATTR, next);
    root.classList.toggle('dark', next === 'dark');
  };

  const applyTheme = (theme) => {
    if (!theme) return;
    root.setAttribute(THEME_ATTR, theme);
    themeSelects().forEach((select) => {
      select.value = theme;
    });
  };

  const isPopoverOpen = (element) => {
    if (!element) return false;
    try {
      if (typeof element.matches === 'function' && element.matches(':popover-open')) {
        return true;
      }
    } catch {
      // Ignore selector support issues.
    }
    return element.getAttribute('data-sk-popover-open') === 'true';
  };

  const popoverApiAvailable = (element) =>
    element && typeof element.showPopover === 'function' && typeof element.hidePopover === 'function';

  const ensureInitialOverlayState = () => {
    document.querySelectorAll('dialog.doc-dialog').forEach((dialog) => {
      dialog.removeAttribute('open');
      dialog.setAttribute('aria-hidden', 'true');
      dialog.removeAttribute('data-sk-state');
    });

    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      popover.setAttribute('aria-hidden', 'true');
      popover.setAttribute('data-sk-popover-open', 'false');
      popover.removeAttribute('data-sk-state');
    });
  };

  const wireNativeOverlaySync = () => {
    document.querySelectorAll('dialog.doc-dialog').forEach((dialog) => {
      dialog.addEventListener('close', () => {
        dialog.removeAttribute('data-sk-state');
        dialog.setAttribute('aria-hidden', 'true');
      });
    });

    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      popover.addEventListener('toggle', () => {
        const open = isPopoverOpen(popover);
        popover.setAttribute('aria-hidden', open ? 'false' : 'true');
        popover.setAttribute('data-sk-popover-open', open ? 'true' : 'false');
        if (open) popover.setAttribute('data-sk-state', 'open');
        else popover.removeAttribute('data-sk-state');
      });
    });
  };

  const createFallbackOverlay = (element) => {
    const isDialog = element.tagName.toLowerCase() === 'dialog';
    const isPopover = element.hasAttribute('popover');

    return {
      open() {
        element.setAttribute('data-sk-state', 'open');
        element.setAttribute('aria-hidden', 'false');

        if (isDialog) {
          element.setAttribute('open', '');
          return;
        }

        if (isPopover) {
          if (popoverApiAvailable(element) && !isPopoverOpen(element)) {
            try {
              element.showPopover();
              return;
            } catch {
              // Fallback to attribute-based state.
            }
          }
          element.setAttribute('data-sk-popover-open', 'true');
        }
      },
      close() {
        element.removeAttribute('data-sk-state');
        element.setAttribute('aria-hidden', 'true');

        if (isDialog) {
          if (typeof element.close === 'function') {
            try {
              element.close();
              return;
            } catch {
              // Continue with attribute fallback.
            }
          }
          element.removeAttribute('open');
          return;
        }

        if (isPopover) {
          if (popoverApiAvailable(element) && isPopoverOpen(element)) {
            try {
              element.hidePopover();
            } catch {
              // Continue with attribute fallback.
            }
          }
          element.setAttribute('data-sk-popover-open', 'false');
        }
      },
    };
  };

  const getOverlayController = (id) => {
    if (!id) return null;
    if (overlayControllers.has(id)) return overlayControllers.get(id);

    const element = document.getElementById(id);
    if (!element) return null;

    let controller = null;
    if (runtimeModule && typeof runtimeModule.Overlay === 'function') {
      const type = element.dataset.docOverlayType || (element.tagName.toLowerCase() === 'dialog' ? 'modal' : 'drawer');
      controller = new runtimeModule.Overlay(element, {
        type,
        closeOnBackdrop: element.hasAttribute('data-close-on-backdrop'),
      });
    } else {
      controller = createFallbackOverlay(element);
    }

    overlayControllers.set(id, controller);
    return controller;
  };

  const openDialogById = (id) => {
    const controller = getOverlayController(id);
    if (controller && typeof controller.open === 'function') {
      controller.open();
    }
  };

  const closeDialogByElement = (dialogElement) => {
    if (!dialogElement || !dialogElement.id) return;
    const controller = getOverlayController(dialogElement.id);
    if (controller && typeof controller.close === 'function') {
      controller.close();
    }
  };

  const positionPopoverNearTrigger = (trigger, popover) => {
    if (!trigger || !popover) return;

    const triggerRect = trigger.getBoundingClientRect();
    const viewportMargin = 12;
    const gap = 8;

    const wasOpen = isPopoverOpen(popover);
    if (!wasOpen) {
      popover.setAttribute('data-sk-popover-open', 'true');
      popover.style.visibility = 'hidden';
      popover.style.pointerEvents = 'none';
    }

    const popoverRect = popover.getBoundingClientRect();
    const fallbackWidth = Math.min(320, window.innerWidth - viewportMargin * 2);
    const fallbackHeight = 140;
    const popoverWidth = Math.max(220, popoverRect.width || fallbackWidth);
    const popoverHeight = Math.max(96, popoverRect.height || fallbackHeight);

    let left = triggerRect.left + triggerRect.width / 2;
    const minLeft = viewportMargin + popoverWidth / 2;
    const maxLeft = window.innerWidth - viewportMargin - popoverWidth / 2;
    left = Math.max(minLeft, Math.min(maxLeft, left));

    let top = triggerRect.bottom + gap;
    if (top + popoverHeight > window.innerHeight - viewportMargin) {
      top = Math.max(viewportMargin, triggerRect.top - popoverHeight - gap);
    }

    popover.style.setProperty('--doc-popover-left', left + 'px');
    popover.style.setProperty('--doc-popover-top', top + 'px');
    popover.style.setProperty('--doc-popover-translate-x', '-50%');

    if (!wasOpen) {
      popover.style.visibility = '';
      popover.style.pointerEvents = '';
      popover.setAttribute('data-sk-popover-open', 'false');
    }
  };

  const openPopoverById = (id, trigger) => {
    const popoverElement = document.getElementById(id);
    if (popoverElement) {
      positionPopoverNearTrigger(trigger, popoverElement);
    }

    const controller = getOverlayController(id);
    if (controller && typeof controller.open === 'function') {
      controller.open();
    }
  };

  const closePopoverById = (id) => {
    const controller = getOverlayController(id);
    if (controller && typeof controller.close === 'function') {
      controller.close();
    }
  };

  const closeAllPopovers = () => {
    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      closePopoverById(popover.id);
    });
  };

  const normalizeToastPosition = (position) => {
    const value = (position || 'top-right').trim().toLowerCase();
    const map = {
      'right-top': 'top-right',
      'center-top': 'top-center',
      'left-top': 'top-left',
      'right-bottom': 'bottom-right',
      'center-bottom': 'bottom-center',
      'left-bottom': 'bottom-left',
    };
    return map[value] || value;
  };

  const normalizeToastActionAlign = (align) => {
    const value = (align || 'end').trim().toLowerCase();
    if (value === 'left' || value === 'start') return 'start';
    return 'end';
  };

  const resolveToastDuration = (duration) => {
    if (!Number.isFinite(duration)) return 3200;
    if (duration === -1) return -1;
    return Math.max(0, Math.trunc(duration));
  };

  const shouldPrependToast = (_position) => true;

  const ensureFallbackToastContainer = (position) => {
    const existing = fallbackToastContainers.get(position);
    if (existing && existing.isConnected) {
      existing.className = 'toast-container toast-' + position;
      return existing;
    }

    const container = document.createElement('div');
    container.id = 'skopos-toast-container-' + position;
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'false');
    container.className = 'toast-container toast-' + position;
    document.body.appendChild(container);
    fallbackToastContainers.set(position, container);
    return container;
  };

  const fallbackNotify = (type, message, options = {}) => {
    const id = 'toast-fallback-' + ++fallbackToastCounter;
    const position = normalizeToastPosition(options.position || 'top-right');
    const duration = resolveToastDuration(options.duration);
    const dismissible = options.dismissible !== false;
    const actionAlign = normalizeToastActionAlign(options.actionAlign);
    const container = ensureFallbackToastContainer(position);

    const toast = document.createElement('div');
    toast.id = id;
    toast.className = 'toast toast-' + type + (options.className ? ' ' + options.className : '');
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
    toast.setAttribute('aria-atomic', 'true');

    if (options.icon) {
      const icon = document.createElement('span');
      icon.className = 'toast-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = String(options.icon);
      toast.appendChild(icon);
    }

    const body = document.createElement('div');
    body.className = 'toast-body';

    if (options.title) {
      const title = document.createElement('strong');
      title.className = 'toast-title';
      title.textContent = String(options.title);
      body.appendChild(title);
    }

    const text = document.createElement('div');
    text.className = 'toast-message';
    text.textContent = String(options.description || message);
    body.appendChild(text);
    toast.appendChild(body);

    const dismiss = () => {
      toast.removeAttribute('data-sk-state');
      window.setTimeout(() => {
        toast.remove();
        if (container && !container.hasChildNodes()) {
          container.remove();
          fallbackToastContainers.delete(position);
        }
        if (typeof options.onDismiss === 'function') options.onDismiss(id);
      }, 260);
    };

    if (options.action && options.action.label) {
      const footer = document.createElement('div');
      footer.className = 'toast-footer toast-footer-' + actionAlign;

      const actionKind =
        options.action.kind === 'button' ? 'button' : 'link';
      const action =
        actionKind === 'button'
          ? document.createElement('button')
          : document.createElement('a');

      if (actionKind === 'button') {
        action.type = 'button';
        action.className = 'toast-action toast-action-button';
      } else {
        action.className = 'toast-action toast-action-link';
        action.href = options.action.href || '#';
        if (options.action.target) action.target = options.action.target;
        if (options.action.rel) action.rel = options.action.rel;
      }

      action.textContent = String(options.action.label);
      action.addEventListener('click', (event) => {
        if (
          actionKind === 'link' &&
          (!options.action.href || typeof options.action.onClick === 'function')
        ) {
          event.preventDefault();
        }

        if (typeof options.action.onClick === 'function') options.action.onClick(id);
        if (options.action.dismiss !== false) dismiss();
      });

      footer.appendChild(action);
      body.appendChild(footer);
    }

    if (dismissible) {
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'toast-close';
      close.setAttribute('aria-label', 'Close notification');
      close.textContent = '×';
      close.addEventListener('click', dismiss);
      toast.appendChild(close);
    }

    if (shouldPrependToast(position)) {
      container.prepend(toast);
    } else {
      container.appendChild(toast);
    }
    requestAnimationFrame(() => {
      toast.setAttribute('data-sk-state', 'open');
    });

    if (duration !== -1) {
      window.setTimeout(dismiss, duration);
    }

    return id;
  };

  const notify = (type, message, options = {}) => {
    if (runtimeModule && typeof runtimeModule.notify === 'function') {
      return runtimeModule.notify(type, message, options);
    }
    return fallbackNotify(type, message, options);
  };

  const readToastTriggerPayload = (trigger) => {
    const type = trigger.getAttribute('data-doc-toast-type') || 'info';
    const title = trigger.getAttribute('data-doc-toast-title');
    const description = trigger.getAttribute('data-doc-toast-description');
    const icon = trigger.getAttribute('data-doc-toast-icon');
    const actionLabel = trigger.getAttribute('data-doc-toast-action-label');
    const actionAlign = trigger.getAttribute('data-doc-toast-action-align');
    const actionKind = trigger.getAttribute('data-doc-toast-action-kind');
    const actionHref = trigger.getAttribute('data-doc-toast-action-href');
    const position = trigger.getAttribute('data-doc-toast-position');
    const durationRaw = Number(trigger.getAttribute('data-doc-toast-duration'));
    const duration = Number.isFinite(durationRaw) ? durationRaw : undefined;
    const message = description || title || 'Notificação';

    const options = {
      title: title || undefined,
      description: description || undefined,
      icon: icon || undefined,
      position: position || undefined,
      duration,
      actionAlign: actionAlign || undefined,
      action: actionLabel
        ? {
            label: actionLabel,
            kind: actionKind || undefined,
            href: actionHref || undefined,
            onClick: () =>
              notify('info', 'Ação executada', {
                title: 'Ação realizada',
                description: 'Você acionou: ' + actionLabel + '.',
                duration: 2000,
              }),
          }
        : undefined,
    };

    return { type, message, options };
  };

  const wireThemeControls = () => {
    const initialMode = readStorage(MODE_KEY);
    const initialTheme = readStorage(THEME_KEY);

    if (initialMode) applyMode(initialMode);
    if (initialTheme) applyTheme(initialTheme);

    modeToggles().forEach((button) => {
      button.addEventListener('click', () => {
        const current = root.getAttribute(MODE_ATTR) === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyMode(next);
        writeStorage(MODE_KEY, next);
      });
    });

    themeSelects().forEach((select) => {
      select.addEventListener('change', () => {
        applyTheme(select.value);
        writeStorage(THEME_KEY, select.value);
      });
    });
  };

  const wireInteractions = () => {
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const pressedToggle = target.closest('[data-doc-toggle-pressed]');
      if (pressedToggle) {
        const pressed = pressedToggle.getAttribute('aria-pressed') === 'true';
        pressedToggle.setAttribute('aria-pressed', String(!pressed));
        return;
      }

      const openDialogTrigger = target.closest('[data-doc-open-dialog]');
      if (openDialogTrigger) {
        const dialogId = openDialogTrigger.getAttribute('data-doc-open-dialog');
        if (dialogId) openDialogById(dialogId);
        return;
      }

      const closeDialogTrigger = target.closest('[data-doc-close-dialog]');
      if (closeDialogTrigger) {
        const dialog = closeDialogTrigger.closest('dialog');
        if (dialog) closeDialogByElement(dialog);
        return;
      }

      const openPopoverTrigger = target.closest('[data-doc-open-popover]');
      if (openPopoverTrigger) {
        const popoverId = openPopoverTrigger.getAttribute('data-doc-open-popover');
        if (popoverId) {
          const popoverElement = document.getElementById(popoverId);
          if (popoverElement) {
            positionPopoverNearTrigger(openPopoverTrigger, popoverElement);
          }
          const shouldUseNativeToggle =
            !!popoverElement &&
            popoverApiAvailable(popoverElement) &&
            openPopoverTrigger.hasAttribute('popovertarget');

          if (!shouldUseNativeToggle) {
            openPopoverById(popoverId, openPopoverTrigger);
          }
        }
        return;
      }

      const closePopoverTrigger = target.closest('[data-doc-close-popover]');
      if (closePopoverTrigger) {
        const popoverId = closePopoverTrigger.getAttribute('data-doc-close-popover');
        if (popoverId) closePopoverById(popoverId);
        return;
      }

      const toastTrigger = target.closest('[data-doc-toast]');
      if (toastTrigger) {
        const payload = readToastTriggerPayload(toastTrigger);
        notify(payload.type, payload.message, payload.options);
        return;
      }

      if (!target.closest('.doc-popover[popover]')) {
        closeAllPopovers();
      }
    });
  };

  const bootRuntime = async () => {
    try {
      runtimeModule = await import('../../runtime/dist/index.js');
      overlayControllers.clear();
    } catch {
      runtimeModule = null;
    }
  };

  ensureInitialOverlayState();
  wireNativeOverlaySync();
  wireThemeControls();
  wireInteractions();
  bootRuntime();
})();
