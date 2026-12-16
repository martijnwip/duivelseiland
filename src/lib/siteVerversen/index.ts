import { revalidatePath } from 'next/cache';

/**
 * Pagina's zijn statisch (ISR). Een wijziging in /admin ververst de cache meteen via revalidatePath. Een script
 * (seed, publiceren) draait buiten een Next.js-request; daar kan dat niet, dus onthouden we dat de site ververst
 * moet worden. scripts/lib/payload-client.ts vraagt de site daarna één keer om te verversen (POST
 * /api/site-verversen, zie handtekening.ts).
 */
const VLAG = Symbol.for('duivelseiland.siteMoetVerversen');
type MetVlag = typeof globalThis & { [VLAG]?: boolean };

/** Voor een script: de site moet na afloop ververst worden. */
export function markeerVoorVerversen() {
  (globalThis as MetVlag)[VLAG] = true;
}

export function siteMoetVerversen(): boolean {
  return Boolean((globalThis as MetVlag)[VLAG]);
}

/** revalidatePath, of buiten een Next.js-request: onthouden voor na het script. */
export function ververs(...args: Parameters<typeof revalidatePath>) {
  try {
    revalidatePath(...args);
  } catch {
    markeerVoorVerversen();
  }
}
