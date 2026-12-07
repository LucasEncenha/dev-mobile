const SCHEMA = `
  CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    authors TEXT NOT NULL,
    year INTEGER,
    cover_id INTEGER,
    editions INTEGER,
    description TEXT,
    saved_at INTEGER NOT NULL
  );
`;

const FIELDS = 'id, title, authors, year, cover_id AS coverId, editions, description';

export async function initializeFavorites(db) {
  await db.execAsync(SCHEMA);
}

export function listFavorites(db) {
  return db.getAllAsync(`SELECT ${FIELDS} FROM favorites ORDER BY saved_at DESC, id ASC;`);
}

export function getFavorite(db, id) {
  return db.getFirstAsync(`SELECT ${FIELDS} FROM favorites WHERE id = ?;`, id);
}

export function saveFavorite(db, book) {
  return db.runAsync(
    `INSERT INTO favorites (id, title, authors, year, cover_id, editions, description, saved_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET description = COALESCE(excluded.description, favorites.description);`,
    book.id,
    book.title,
    book.authors,
    book.year ?? null,
    book.coverId ?? null,
    book.editions ?? null,
    book.description ?? null,
    Date.now(),
  );
}

export function removeFavorite(db, id) {
  return db.runAsync('DELETE FROM favorites WHERE id = ?;', id);
}
