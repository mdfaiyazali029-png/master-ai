// master-ai/lib/nav.ts
// Navigation kabhi crash na kare
export function safeReplace(router: any, path: string) {
  try {
    router.replace(path as any);
  } catch (e) {
    console.error('safeReplace failed', path, e);
  }
}

export function safePush(router: any, path: string) {
  try {
    router.push(path as any);
  } catch (e) {
    console.error('safePush failed', path, e);
  }
}
