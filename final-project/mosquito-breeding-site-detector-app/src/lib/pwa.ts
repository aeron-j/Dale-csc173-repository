import { registerSW } from 'virtual:pwa-register';

export type PwaStatus = 'unsupported' | 'preparing' | 'ready';

const supported = import.meta.env.PROD && 'serviceWorker' in navigator;
let status: PwaStatus = !supported ? 'unsupported' : navigator.serviceWorker.controller ? 'ready' : 'preparing';
const listeners = new Set<() => void>();

function set(next: PwaStatus) {
  status = next;
  listeners.forEach((l) => l());
}

// Registers the service worker that caches the app, the runtime and the models for offline use.
export function initPwa() {
  if (!supported) return;
  registerSW({
    immediate: true,
    onOfflineReady: () => set('ready'),
    onRegisterError: () => set('unsupported'),
  });
}

export const subscribePwa = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
export const getPwaStatus = () => status;
