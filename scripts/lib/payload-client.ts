import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { getPayload } from 'payload';
import config from '../../src/payload.config';
import { siteMoetVerversen } from '../../src/lib/siteVerversen';

let afsluitenGeregistreerd = false;

/**
 * Payload voor scripts. Heeft het script iets openbaars gewijzigd (de revalidate-hooks konden buiten Next.js niets
 * doen, zie src/lib/siteVerversen), dan vraagt het bij het afsluiten de site om te verversen. Via 'exit', zodat het
 * bij elke process.exit werkt; daar mag alleen synchrone code, dus een los proces met spawnSync.
 */
export async function getClient() {
  if (!afsluitenGeregistreerd) {
    afsluitenGeregistreerd = true;
    process.on('exit', () => {
      if (!siteMoetVerversen()) return;
      spawnSync(process.execPath, ['run', join(import.meta.dirname, 'ververs-site.ts')], { env: process.env, stdio: 'inherit' });
    });
  }
  return getPayload({ config });
}
