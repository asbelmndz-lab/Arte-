import { Participante, RegistroSesion, RespaldoClinicoJSON } from '../types/clinical';

/**
 * Base de datos 100% local / offline-first (IndexedDB) para "Arte Terapia · HHA".
 * Almacena las tablas relacionales `participantes` y `registrosSesiones` con
 * borrado en cascada e imágenes locales de las obras de arte terapia.
 */

const DB_NAME = 'ArteTerapiaHHADB';
const DB_VERSION = 1;
const STORE_PARTICIPANTES = 'participantes';
const STORE_REGISTROS = 'registrosSesiones';
const SEED_FLAG_KEY = 'arte_terapia_hha_seeded_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PARTICIPANTES)) {
        const pStore = db.createObjectStore(STORE_PARTICIPANTES, { keyPath: 'id' });
        pStore.createIndex('numeroHistoriaClinica', 'numeroHistoriaClinica', { unique: false });
        pStore.createIndex('tipoParticipante', 'tipoParticipante', { unique: false });
        pStore.createIndex('modalidadParticipacion', 'modalidadParticipacion', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_REGISTROS)) {
        const rStore = db.createObjectStore(STORE_REGISTROS, { keyPath: 'id' });
        rStore.createIndex('pacienteId', 'pacienteId', { unique: false });
        rStore.createIndex('fechaSesion', 'fechaSesion', { unique: false });
        rStore.createIndex('canalExpresion', 'canalExpresion', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB'));
  });
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function createInitialSampleData(): {
  participantes: Participante[];
  registros: RegistroSesion[];
} {
  const now = new Date().toISOString();
  const p1Id = 'hha-p-001';
  const p2Id = 'hha-p-002';
  const p3Id = 'hha-p-003';
  const p4Id = 'hha-p-004';

  const participantes: Participante[] = [
    {
      id: p1Id,
      tipoParticipante: '1. Paciente',
      nombreCompleto: 'Elena Morales Castañeda',
      numeroHistoriaClinica: 'HHA-2026-0412',
      edad: 38,
      sexo: '2. Femenino',
      nivelEducativo: '5. Universitario',
      ocupacion: '2. Con vínculo laboral',
      diagnosticoIngreso: '6A71 Trastorno depresivo recurrente',
      modalidadParticipacion: '1. Ingresado',
      numeroHospitalizacion: 'SALA-14B-209',
      telefonoContacto: '+53 5342 8810',
      medicoResponsable: 'Dra. Beatriz Valdés R.',
      observacionesClinicas:
        'Buena adherencia al taller de los jueves. Responde positivamente al trabajo con acuarelas y tonos cálidos.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: p2Id,
      tipoParticipante: '1. Paciente',
      nombreCompleto: 'Carlos Alberto Domínguez Ruiz',
      numeroHistoriaClinica: 'HHA-2026-0389',
      edad: 51,
      sexo: '1. Masculino',
      nivelEducativo: '4. Secundaria',
      ocupacion: '1. Sin vínculo laboral',
      diagnosticoIngreso: '6B00 Trastorno de ansiedad generalizada',
      modalidadParticipacion: '2. Ambulatorio',
      numeroHospitalizacion: '',
      telefonoContacto: '+53 5291 4407',
      medicoResponsable: 'Dr. Ernesto León P.',
      observacionesClinicas:
        'Asiste puntualmente en consulta externa. Disminución notable de inquietud motora durante la fase de dibujo.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: p3Id,
      tipoParticipante: '1. Paciente',
      nombreCompleto: 'Yanet Herrera Fonseca',
      numeroHistoriaClinica: 'HHA-2026-0455',
      edad: 29,
      sexo: '2. Femenino',
      nivelEducativo: '5. Universitario',
      ocupacion: '2. Con vínculo laboral',
      diagnosticoIngreso: '6B43 Trastorno de adaptación',
      modalidadParticipacion: '3. Pte. virtual',
      numeroHospitalizacion: '',
      telefonoContacto: '+53 5810 2294',
      medicoResponsable: 'Dra. Beatriz Valdés R.',
      observacionesClinicas:
        'Participa desde su domicilio enviando fotografías de sus obras en los encuentros virtuales de los jueves.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: p4Id,
      tipoParticipante: '2. Acompañante',
      nombreCompleto: 'Martha Castañeda López',
      numeroHistoriaClinica: 'HHA-AC-2026-0118',
      edad: 64,
      sexo: '2. Femenino',
      nivelEducativo: '3. Primaria completa',
      ocupacion: '1. Sin vínculo laboral',
      diagnosticoIngreso: 'QE82 Acompañante / Familiar en apoyo terapéutico',
      modalidadParticipacion: '1. Ingresado',
      numeroHospitalizacion: 'SALA-14B-209',
      telefonoContacto: '+53 5342 8811',
      medicoResponsable: 'Dra. Beatriz Valdés R.',
      observacionesClinicas:
        'Madre acompañante en sala. Se integra activamente en las dinámicas expresivas para manejo de sobrecarga del cuidador.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const registros: RegistroSesion[] = [
    {
      id: 'hha-r-001',
      pacienteId: p1Id,
      fechaSesion: '2026-12-17',
      tituloObra: 'Horizonte sereno al amanecer',
      canalExpresion: 'presencial',
      expresionCreativaPresencial: '1. Dibujo',
      participaciones: 4,
      registros: 1,
      sesiones: 6,
      modulo: 2,
      ciclo: 1,
      numeroParticipantes: 11,
      imagenUri: '/src/assets/images/obra_acuarela_mar_1797703181874.jpg',
      notasSesion:
        'Expresión fluida con transiciones suaves entre ámbar y turquesa. Verbalizó sensación de calma y apertura al compartir su obra con el grupo.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'hha-r-002',
      pacienteId: p2Id,
      fechaSesion: '2026-12-17',
      tituloObra: 'Sendero de la palma real',
      canalExpresion: 'presencial',
      expresionCreativaPresencial: '1. Dibujo',
      participaciones: 3,
      registros: 1,
      sesiones: 6,
      modulo: 2,
      ciclo: 1,
      numeroParticipantes: 11,
      imagenUri: '/src/assets/images/obra_arbol_carboncillo_1797703181981.jpg',
      notasSesion:
        'Trazo firme y estructurado con carboncillo y lápices de color. Relaciona el sendero con metas cotidianas alcanzables tras el alta.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'hha-r-003',
      pacienteId: p3Id,
      fechaSesion: '2026-12-10',
      tituloObra: 'Centro botánico en equilibrio',
      canalExpresion: 'virtual',
      expresionCreativaVirtual: '1. Dibujo en foto',
      participaciones: 2,
      registros: 1,
      sesiones: 5,
      modulo: 2,
      ciclo: 1,
      numeroParticipantes: 9,
      imagenUri: '/src/assets/images/obra_mandala_pastel_1797703181968.jpg',
      notasSesion:
        'Enviada durante la sesión virtual del jueves. Empleó pastel graso con simetría concéntrica para regular la respiración y enfocar la atención.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'hha-r-004',
      pacienteId: p4Id,
      fechaSesion: '2026-12-10',
      tituloObra: 'Aves de papel sobre el mar',
      canalExpresion: 'presencial',
      expresionCreativaPresencial: '3. Otra',
      participaciones: 2,
      registros: 1,
      sesiones: 5,
      modulo: 2,
      ciclo: 1,
      numeroParticipantes: 9,
      imagenUri: '/src/assets/images/obra_collage_poesia_1797703182506.jpg',
      notasSesion:
        'Técnica mixta de origami y aguada. Destacó el valor del espacio compartido con otros familiares y pacientes del hospital.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'hha-r-005',
      pacienteId: p1Id,
      fechaSesion: '2026-12-03',
      tituloObra: 'Diario breve de gratitud',
      canalExpresion: 'presencial',
      expresionCreativaPresencial: '2. Texto',
      participaciones: 3,
      registros: 1,
      sesiones: 4,
      modulo: 1,
      ciclo: 1,
      numeroParticipantes: 10,
      imagenUri: '',
      notasSesion:
        'Escritura terapéutica de tres párrafos enfocada en recursos personales de afrontamiento y red de apoyo familiar.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  return { participantes, registros };
}

export async function seedIfFirstLaunch(): Promise<void> {
  if (localStorage.getItem(SEED_FLAG_KEY) === 'true') {
    return;
  }
  const existing = await getAllParticipantes();
  if (existing.length > 0) {
    localStorage.setItem(SEED_FLAG_KEY, 'true');
    return;
  }

  const { participantes, registros } = createInitialSampleData();
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_PARTICIPANTES, STORE_REGISTROS], 'readwrite');
    const pStore = tx.objectStore(STORE_PARTICIPANTES);
    const rStore = tx.objectStore(STORE_REGISTROS);
    for (const p of participantes) pStore.put(p);
    for (const r of registros) rStore.put(r);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  localStorage.setItem(SEED_FLAG_KEY, 'true');
}

export async function getAllParticipantes(): Promise<Participante[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PARTICIPANTES, 'readonly');
    const req = tx.objectStore(STORE_PARTICIPANTES).getAll();
    req.onsuccess = () => {
      const list = (req.result as Participante[]).sort((a, b) =>
        a.nombreCompleto.localeCompare(b.nombreCompleto, 'es')
      );
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getAllRegistros(): Promise<RegistroSesion[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_REGISTROS, 'readonly');
    const req = tx.objectStore(STORE_REGISTROS).getAll();
    req.onsuccess = () => {
      const list = (req.result as RegistroSesion[]).sort((a, b) => {
        if (b.fechaSesion !== a.fechaSesion) {
          return b.fechaSesion.localeCompare(a.fechaSesion);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveParticipante(participante: Participante): Promise<Participante> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PARTICIPANTES, 'readwrite');
    tx.objectStore(STORE_PARTICIPANTES).put(participante);
    tx.oncomplete = () => resolve(participante);
    tx.onerror = () => reject(tx.error);
  });
}

/** Borrado en cascada: elimina el participante y todos sus registros de sesiones en una transacción atómica. */
export async function deleteParticipanteCascade(participanteId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_PARTICIPANTES, STORE_REGISTROS], 'readwrite');
    const pStore = tx.objectStore(STORE_PARTICIPANTES);
    const rStore = tx.objectStore(STORE_REGISTROS);

    pStore.delete(participanteId);

    const index = rStore.index('pacienteId');
    const cursorReq = index.openCursor(IDBKeyRange.only(participanteId));
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveRegistroSesion(registro: RegistroSesion): Promise<RegistroSesion> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_REGISTROS, 'readwrite');
    tx.objectStore(STORE_REGISTROS).put(registro);
    tx.oncomplete = () => resolve(registro);
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteRegistroSesion(registroId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_REGISTROS, 'readwrite');
    tx.objectStore(STORE_REGISTROS).delete(registroId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function replaceAllClinicalData(
  participantes: Participante[],
  registros: RegistroSesion[]
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_PARTICIPANTES, STORE_REGISTROS], 'readwrite');
    const pStore = tx.objectStore(STORE_PARTICIPANTES);
    const rStore = tx.objectStore(STORE_REGISTROS);
    pStore.clear();
    rStore.clear();
    for (const p of participantes) pStore.put(p);
    for (const r of registros) rStore.put(r);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function mergeClinicalData(
  participantes: Participante[],
  registros: RegistroSesion[]
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_PARTICIPANTES, STORE_REGISTROS], 'readwrite');
    const pStore = tx.objectStore(STORE_PARTICIPANTES);
    const rStore = tx.objectStore(STORE_REGISTROS);
    for (const p of participantes) pStore.put(p);
    for (const r of registros) rStore.put(r);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllClinicalData(): Promise<void> {
  await replaceAllClinicalData([], []);
  localStorage.setItem(SEED_FLAG_KEY, 'true');
}

export async function restoreSampleData(): Promise<void> {
  const { participantes, registros } = createInitialSampleData();
  await replaceAllClinicalData(participantes, registros);
  localStorage.setItem(SEED_FLAG_KEY, 'true');
}

export async function buildBackupPayload(): Promise<RespaldoClinicoJSON> {
  const [participantes, registrosSesiones] = await Promise.all([
    getAllParticipantes(),
    getAllRegistros(),
  ]);
  return {
    version: '1.0',
    app: 'Arte Terapia · HHA',
    hospital: 'Hospital Hermanos Ameijeiras',
    exportedAt: new Date().toISOString(),
    participantes,
    registrosSesiones,
  };
}
