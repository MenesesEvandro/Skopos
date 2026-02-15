(() => {
  const root = document.documentElement;
  const MODE_ATTR = 'data-mode';
  const THEME_ATTR = 'data-theme';
  const MODE_KEY = 'skopos-docs-mode';
  const THEME_KEY = 'skopos-docs-theme';
  const overlayControllers = new Map();
  const runtimeModule = window.SkoposRuntime;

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

  const BODY_OVERLAY_CLASS = 'sk-overlay-open';
  const MODAL_OVERLAY_SELECTOR = '[data-sk-overlay-type="modal"][data-sk-overlay]';

  const resolveOverlayMode = (element) => {
    const current = element.getAttribute('data-sk-overlay');
    if (current === 'dialog' || current === 'popover' || current === 'state') {
      return current;
    }
    if (element.tagName.toLowerCase() === 'dialog') return 'dialog';
    if (element.hasAttribute('popover')) return 'popover';
    return 'state';
  };

  const resolveOverlayType = (element) =>
    element.dataset.docOverlayType || (element.tagName.toLowerCase() === 'dialog' ? 'modal' : 'drawer');

  const applyOverlayMetadata = (element) => {
    const mode = resolveOverlayMode(element);
    const type = resolveOverlayType(element);

    element.setAttribute('data-sk-overlay', mode);
    element.setAttribute('data-sk-overlay-type', type);

    if (type === 'modal' && mode !== 'popover') {
      element.setAttribute('aria-modal', 'true');
    }

    return { mode, type };
  };

  const isManagedOverlayOpen = (element) => {
    const mode = resolveOverlayMode(element);

    if (mode === 'dialog') return element.hasAttribute('open');
    if (mode === 'popover') return isPopoverOpen(element);
    return element.getAttribute('data-sk-state') === 'open';
  };

  const syncOverlayBodyState = () => {
    const overlays = Array.from(document.querySelectorAll(MODAL_OVERLAY_SELECTOR));
    const hasOpenModal = overlays.some((overlay) => {
      if (resolveOverlayMode(overlay) === 'popover') return false;
      return isManagedOverlayOpen(overlay);
    });

    document.body.classList.toggle(BODY_OVERLAY_CLASS, hasOpenModal);
  };

  const ensureInitialOverlayState = () => {
    document.querySelectorAll('dialog.doc-dialog').forEach((dialog) => {
      applyOverlayMetadata(dialog);
      dialog.removeAttribute('open');
      dialog.setAttribute('aria-hidden', 'true');
      dialog.removeAttribute('data-sk-state');
    });

    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      applyOverlayMetadata(popover);
      popover.setAttribute('aria-hidden', 'true');
      popover.setAttribute('data-sk-popover-open', 'false');
      popover.removeAttribute('data-sk-state');
    });

    syncOverlayBodyState();
  };

  const wireNativeOverlaySync = () => {
    document.querySelectorAll('dialog.doc-dialog').forEach((dialog) => {
      dialog.addEventListener('close', () => {
        dialog.removeAttribute('data-sk-state');
        dialog.setAttribute('aria-hidden', 'true');
        syncOverlayBodyState();
      });
    });

    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      popover.addEventListener('toggle', () => {
        const open = isPopoverOpen(popover);
        popover.setAttribute('aria-hidden', open ? 'false' : 'true');
        popover.setAttribute('data-sk-popover-open', open ? 'true' : 'false');
        if (open) popover.setAttribute('data-sk-state', 'open');
        else popover.removeAttribute('data-sk-state');
        syncOverlayBodyState();
      });
    });
  };

  const getOverlayController = (id) => {
    if (!id) return null;
    if (overlayControllers.has(id)) return overlayControllers.get(id);

    const element = document.getElementById(id);
    if (!element) return null;

    const { type } = applyOverlayMetadata(element);
    const controller = new runtimeModule.Overlay(element, {
      type,
      closeOnBackdrop: element.hasAttribute('data-close-on-backdrop'),
    });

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

  const notify = (type, message, options = {}) =>
    runtimeModule.notify(type, message, options);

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
    const durationAttr = trigger.getAttribute('data-doc-toast-duration');
    const durationRaw = durationAttr === null ? Number.NaN : Number(durationAttr);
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

  ensureInitialOverlayState();
  wireNativeOverlaySync();
  wireThemeControls();
  if (!runtimeModule || typeof runtimeModule.Overlay !== 'function' || typeof runtimeModule.notify !== 'function') {
    const message =
      '[Skopos CORE docs] Runtime obrigatório não carregado. Verifique se "./runtime/skopos.min.js" foi gerado.';
    console.error(message);
    throw new Error(message);
  }

  overlayControllers.clear();
  wireInteractions();
})();
