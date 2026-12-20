// master-ai/lib/errorLog.ts
export type LastError = {
  message: string;
  stack?: string;
  time?: number;
};

let lastError: LastError | null = null;
let installed = false;

// App start par ek baar call karo: JS ki aakhri galti yaad rakhta hai
export function installErrorLogger(): void {
  const g: any = globalThis;
  if (installed || !g.ErrorUtils) return;
  installed = true;

  const previous = g.ErrorUtils.getGlobalHandler?.();
  g.ErrorUtils.setGlobalHandler((error: any, isFatal?: boolean) => {
    try {
      lastError = {
        message: String(error?.message ?? error),
        stack: error?.stack ? String(error.stack) : undefined,
        time: Date.now(),
      };
    } catch {}
    previous?.(error, isFatal);
  });
}

export function clearLastError(): void {
  lastError = null;
}

export function readLastError(): LastError | null {
  return lastError;
}
