/**
 * Utilidades de calendario clínico para sesiones semanales de los jueves.
 * Opera exclusivamente con fechas locales ISO (YYYY-MM-DD) sin desfases de zona horaria.
 */

const DIAS_SEMANA = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

const MESES_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function parseLocalIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function formatLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Retorna true si la fecha ISO corresponde a un jueves (day === 4). */
export function isThursday(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  return parseLocalIsoDate(isoDate).getDay() === 4;
}

/** Retorna el nombre en español del día de la semana para una fecha ISO. */
export function getWeekdayNameEs(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  return DIAS_SEMANA[parseLocalIsoDate(isoDate).getDay()] ?? '';
}

/**
 * Sugiere el jueves más cercano a la fecha dada (por defecto hoy).
 * Si hoy es lunes-miércoles, sugiere el jueves de esa misma semana (+1..+3);
 * si es jueves, hoy mismo; si es viernes-sábado, el jueves reciente (-1..-2);
 * si es domingo, el jueves anterior (-3) o próximo (+4) -> más cercano es -3.
 */
export function getNearestThursday(referenceDate: Date = new Date()): string {
  const date = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
    0,
    0,
    0
  );
  const day = date.getDay(); // 0=Dom, 1=Lun, 2=Mar, 3=Mié, 4=Jue, 5=Vie, 6=Sáb
  const diffToThursday = 4 - day;
  let offset = diffToThursday;
  if (diffToThursday > 3) {
    offset = diffToThursday - 7;
  } else if (diffToThursday < -3) {
    offset = diffToThursday + 7;
  }
  date.setDate(date.getDate() + offset);
  return formatLocalIsoDate(date);
}

/** Ajusta cualquier fecha ISO al jueves más cercano de su semana clínica. */
export function adjustToNearestThursday(isoDate: string): string {
  return getNearestThursday(parseLocalIsoDate(isoDate));
}

/** Formatea una fecha ISO de manera legible: "Jueves, 17 dic 2026". */
export function formatClinicalDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const dt = parseLocalIsoDate(isoDate);
  const diaNombre = DIAS_SEMANA[dt.getDay()];
  const cap = diaNombre.charAt(0).toUpperCase() + diaNombre.slice(1);
  return `${cap}, ${dt.getDate()} ${MESES_CORTOS[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** Formatea una fecha ISO corta para gráficos: "17 dic". */
export function formatShortDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const dt = parseLocalIsoDate(isoDate);
  return `${dt.getDate()} ${MESES_CORTOS[dt.getMonth()]}`;
}

/** Formatea una fecha ISO larga: "jueves 17 de diciembre de 2026". */
export function formatLongDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const dt = parseLocalIsoDate(isoDate);
  return `${DIAS_SEMANA[dt.getDay()]} ${dt.getDate()} de ${MESES_ES[dt.getMonth()]} de ${dt.getFullYear()}`;
}
