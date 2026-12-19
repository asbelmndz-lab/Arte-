import {
  Participante,
  RegistroSesion,
  RespaldoClinicoJSON,
  obtenerEtiquetaExpresion,
} from '../types/clinical';

/**
 * Utilidades de exportación e importación local (JSON con imágenes y CSV clínico con BOM UTF-8).
 */

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadBlob(content: BlobPart, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function todayStamp(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

/** Exporta el respaldo completo en JSON incluyendo rutas / Data URLs de imágenes. */
export function exportBackupJson(payload: RespaldoClinicoJSON): void {
  const json = JSON.stringify(payload, null, 2);
  downloadBlob(
    json,
    `arte-terapia-hha-respaldo-${todayStamp()}.json`,
    'application/json;charset=utf-8'
  );
}

/** Exporta la tabla de Participantes en CSV listo para Excel / SPSS. */
export function exportParticipantesCsv(participantes: Participante[]): void {
  const headers = [
    'ID',
    'Tipo de participante',
    'Nombre completo',
    'N. Historia Clinica',
    'Edad',
    'Sexo',
    'Nivel educativo',
    'Ocupacion',
    'Diagnostico ingreso CIE-11',
    'Modalidad participacion',
    'Numero hospitalizacion',
    'Telefono contacto',
    'Medico responsable',
    'Observaciones clinicas',
  ];

  const rows = participantes.map((p) => [
    p.id,
    p.tipoParticipante,
    p.nombreCompleto,
    p.numeroHistoriaClinica,
    p.edad,
    p.sexo,
    p.nivelEducativo,
    p.ocupacion,
    p.diagnosticoIngreso,
    p.modalidadParticipacion,
    p.numeroHospitalizacion?.trim() ? p.numeroHospitalizacion : 'No aplica',
    p.telefonoContacto ?? '',
    p.medicoResponsable ?? '',
    p.observacionesClinicas ?? '',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  downloadBlob(
    '\uFEFF' + csv,
    `arte-terapia-hha-participantes-${todayStamp()}.csv`,
    'text/csv;charset=utf-8'
  );
}

/** Exporta la tabla de Registros de Sesiones de Jueves en CSV completo con las 15 variables. */
export function exportSesionesCsv(
  participantes: Participante[],
  registros: RegistroSesion[]
): void {
  const byId = new Map(participantes.map((p) => [p.id, p]));

  const headers = [
    'ID Registro',
    'Fecha sesion',
    'Tipo de participante',
    'Nombre participante',
    'N. Historia Clinica',
    'Modalidad',
    'Diagnostico CIE-11',
    'Titulo obra',
    'Canal expresion',
    'Expresion creativa',
    'Sesiones',
    'Participaciones',
    'Modulo',
    'Ciclo',
    'Numero participantes sesion',
    'Registros',
    'Tiene imagen',
    'Notas clinicas sesion',
  ];

  const rows = registros.map((r) => {
    const p = byId.get(r.pacienteId);
    return [
      r.id,
      r.fechaSesion,
      p?.tipoParticipante ?? '',
      p?.nombreCompleto ?? '',
      p?.numeroHistoriaClinica ?? '',
      p?.modalidadParticipacion ?? '',
      p?.diagnosticoIngreso ?? '',
      r.tituloObra,
      r.canalExpresion === 'presencial' ? 'Presencial' : 'Virtual',
      obtenerEtiquetaExpresion(r),
      r.sesiones,
      r.participaciones,
      r.modulo,
      r.ciclo,
      r.numeroParticipantes,
      r.registros,
      r.imagenUri ? 'Si' : 'No',
      r.notasSesion ?? '',
    ];
  });

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  downloadBlob(
    '\uFEFF' + csv,
    `arte-terapia-hha-sesiones-jueves-${todayStamp()}.csv`,
    'text/csv;charset=utf-8'
  );
}

/** Valida y parsea un archivo de respaldo JSON importado por el usuario. */
export function parseBackupJsonText(text: string): {
  ok: true;
  participantes: Participante[];
  registrosSesiones: RegistroSesion[];
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(text) as Partial<RespaldoClinicoJSON>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'El archivo no contiene un objeto JSON válido.' };
    }
    if (!Array.isArray(parsed.participantes) || !Array.isArray(parsed.registrosSesiones)) {
      return {
        ok: false,
        error: 'El archivo debe contener las listas "participantes" y "registrosSesiones".',
      };
    }

    const participantesValidos = parsed.participantes.filter(
      (p): p is Participante =>
        Boolean(p && typeof p.id === 'string' && typeof p.nombreCompleto === 'string')
    );

    const idsValidos = new Set(participantesValidos.map((p) => p.id));

    const registrosValidos = parsed.registrosSesiones.filter(
      (r): r is RegistroSesion =>
        Boolean(
          r &&
            typeof r.id === 'string' &&
            typeof r.pacienteId === 'string' &&
            typeof r.fechaSesion === 'string' &&
            idsValidos.has(r.pacienteId)
        )
    );

    return {
      ok: true,
      participantes: participantesValidos,
      registrosSesiones: registrosValidos,
    };
  } catch {
    return {
      ok: false,
      error: 'No se pudo leer el archivo JSON. Verifica que no esté dañado.',
    };
  }
}

/** Comprime una imagen subida desde cámara o galería para almacenamiento local rápido en IndexedDB. */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1400,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
