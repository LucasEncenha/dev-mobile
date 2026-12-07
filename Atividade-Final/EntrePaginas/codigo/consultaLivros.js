const OPEN_LIBRARY = 'https://openlibrary.org';
const COVERS = 'https://covers.openlibrary.org';
const FIELDS = 'key,title,author_name,first_publish_year,cover_i,edition_count';

export const initialQuery = 'Machado de Assis';

async function requestJson(path, signal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, 12000);
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel, { once: true });

  try {
    const response = await fetch(`${OPEN_LIBRARY}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`Open Library (${response.status})`);
    return await response.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

export function normalizeBook(entry) {
  const rawKey = typeof entry?.key === 'string' ? entry.key : '';
  const title = typeof entry?.title === 'string' ? entry.title.trim() : '';
  const id = rawKey.replace(/^\/works\//, '');
  if (!/^OL\d+W$/.test(id) || !title) return null;

  return {
    id,
    title,
    authors: Array.isArray(entry.author_name) ? entry.author_name.filter(Boolean).join(', ') : '',
    year: Number.isInteger(entry.first_publish_year) ? entry.first_publish_year : null,
    coverId: Number.isInteger(entry.cover_i) && entry.cover_i > 0 ? entry.cover_i : null,
    editions: Number.isInteger(entry.edition_count) ? entry.edition_count : null,
    description: null,
  };
}

export async function searchBooks(query, signal) {
  const params = new URLSearchParams({ q: query, fields: FIELDS, lang: 'pt', limit: '24' });
  const data = await requestJson(`/search.json?${params.toString()}`, signal);
  if (!Array.isArray(data?.docs)) throw new Error('Resposta inválida da Open Library');

  const result = new Map();
  for (const entry of data.docs) {
    const book = normalizeBook(entry);
    if (book && !result.has(book.id)) result.set(book.id, book);
  }
  return [...result.values()];
}

export async function fetchDescription(id, signal) {
  if (!/^OL\d+W$/.test(id)) throw new Error('Identificador de livro inválido');
  const data = await requestJson(`/works/${id}.json`, signal);
  const text = typeof data?.description === 'string' ? data.description : data?.description?.value;
  if (typeof text !== 'string') return '';

  return text
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\r\n/g, '\n')
    .trim();
}

export function coverUrl(id, size = 'M') {
  return `${COVERS}/b/id/${id}-${size}.jpg?default=false`;
}
