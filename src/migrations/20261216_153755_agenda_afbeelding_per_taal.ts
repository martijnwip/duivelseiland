import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

/**
 * Agenda: de afbeelding wordt per taal (`image` localized), voor een poster met Nederlandse en een met Engelse tekst.
 *
 * Met de hand geschreven in plaats van de gegenereerde versie: die bouwt de tabel `agenda` opnieuw op zonder
 * `image_id` over te zetten, en het weggooien van `agenda` kan via ON DELETE CASCADE de vertalingen en het
 * programma meenemen. Hier blijft `agenda` staan:
 * - `agenda_locales` krijgt een kolom `image_id`, gevuld met de huidige afbeelding voor elke taal;
 * - de oude kolom `agenda.image_id` blijft ongebruikt staan (SQLite kan een kolom met een foreign key niet weggooien);
 *   hij wordt leeggemaakt zodat er geen tweede, verouderde waarheid blijft.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`agenda_locales\` ADD \`image_id\` integer REFERENCES media(id);`)
  await db.run(
    sql`UPDATE \`agenda_locales\` SET \`image_id\` = (SELECT \`image_id\` FROM \`agenda\` WHERE \`agenda\`.\`id\` = \`agenda_locales\`.\`_parent_id\`);`,
  )
  await db.run(sql`UPDATE \`agenda\` SET \`image_id\` = NULL;`)
  await db.run(sql`DROP INDEX IF EXISTS \`agenda_image_idx\`;`)
  await db.run(sql`CREATE INDEX \`agenda_image_idx\` ON \`agenda_locales\` (\`image_id\`,\`_locale\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Terug naar één afbeelding: de Nederlandse.
  await db.run(
    sql`UPDATE \`agenda\` SET \`image_id\` = (SELECT \`image_id\` FROM \`agenda_locales\` WHERE \`agenda_locales\`.\`_parent_id\` = \`agenda\`.\`id\` AND \`_locale\` = 'nl');`,
  )
  await db.run(sql`DROP INDEX IF EXISTS \`agenda_image_idx\`;`)
  // Een kolom met een foreign key kan SQLite niet weggooien: `agenda_locales` opnieuw opbouwen (niets verwijst ernaar).
  await db.run(sql`CREATE TABLE \`__new_agenda_locales\` (
  	\`title\` text NOT NULL,
  	\`content\` text,
  	\`intro\` text,
  	\`cta_label\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`agenda\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_agenda_locales\`("title", "content", "intro", "cta_label", "id", "_locale", "_parent_id") SELECT "title", "content", "intro", "cta_label", "id", "_locale", "_parent_id" FROM \`agenda_locales\`;`)
  await db.run(sql`DROP TABLE \`agenda_locales\`;`)
  await db.run(sql`ALTER TABLE \`__new_agenda_locales\` RENAME TO \`agenda_locales\`;`)
  await db.run(sql`CREATE UNIQUE INDEX \`agenda_locales_locale_parent_id_unique\` ON \`agenda_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`agenda_locales_parent_id_idx\` ON \`agenda_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`agenda_image_idx\` ON \`agenda\` (\`image_id\`);`)
}
