import { useContext } from "react";
import {
  Skopos,
  toastManager,
  type ToastOptions,
  type ToastType,
} from "@menesesevandro/skopos-runtime";
import { SkoposContext } from "./context.js";

export interface Toast {
  (type: ToastType, message: string, options?: ToastOptions): string;
  success: (message: string, options?: ToastOptions) => string;
  error: (message: string, options?: ToastOptions) => string;
  warning: (message: string, options?: ToastOptions) => string;
  info: (message: string, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

export function useSkopos() {
  const context = useContext(SkoposContext);

  return {
    ...context,
    runtime: Skopos,
    stateManager: Skopos.stateManager,
    physics: Skopos.physics,
  };
}

export function useToast(): Toast {
  const notify = ((type: ToastType, message: string, options?: ToastOptions) =>
    Skopos.notify(type, message, options)) as Toast;

  notify.success = (message, options) =>
    Skopos.notify("success", message, options);
  notify.error = (message, options) => Skopos.notify("error", message, options);
  notify.warning = (message, options) =>
    Skopos.notify("warning", message, options);
  notify.info = (message, options) => Skopos.notify("info", message, options);
  notify.dismiss = (id) => toastManager.dismiss(id);
  notify.dismissAll = () => toastManager.dismissAll();

  return notify;
}

export function useSkoposTheme() {
  const context = useContext(SkoposContext);
  return {
    themeState: context.themeState,
    setMode: context.setMode,
    setTheme: context.setTheme,
    setToken: context.setToken,
    setTokens: context.setTokens,
    resetTokens: context.resetTokens,
  };
}
