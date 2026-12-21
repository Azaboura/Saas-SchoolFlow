/**
 * Dates envoyées aux colonnes `date` de Postgres (issue_date, due_date, date_of_birth).
 *
 * La base n'accepte que AAAA-MM-JJ. Certains reçus gardés dans les navigateurs portent encore une
 * date à la française (« 18/12/2026 ») : Postgres refusait alors TOUT le lot de reçus envoyé par
 * /api/sync (« date/time field value out of range »), et aucun reçu du lot n'était enregistré.
 *
 * Accepte AAAA-MM-JJ, AAAA-MM-JJTHH:MM…, JJ/MM/AAAA, JJ-MM-AAAA et JJ.MM.AAAA.
 * Renvoie `fallback` pour une valeur vide ou qui n'est pas une vraie date du calendrier.
 */
export function toDbDate<T extends string | null>(value: unknown, fallback: T): string | T {
  const raw = String(value ?? '').trim();
  if (!raw) return fallback;

  let y: number;
  let m: number;
  let d: number;

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/.exec(raw);
  const fr = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(raw);
  if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else if (fr) {
    d = Number(fr[1]);
    m = Number(fr[2]);
    y = Number(fr[3]);
  } else {
    return fallback;
  }

  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return fallback;
  }
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
