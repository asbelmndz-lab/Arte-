/**
 * Modelo de datos clínico exacto para "Arte Terapia · HHA"
 * Hospital Hermanos Ameijeiras — 15 variables de operacionalización + campos clave.
 */

export type TipoParticipante = '1. Paciente' | '2. Acompañante';

export type Sexo = '1. Masculino' | '2. Femenino';

export type NivelEducativo =
  | '1. Sin escolaridad'
  | '2. Primaria incompleta'
  | '3. Primaria completa'
  | '4. Secundaria'
  | '5. Universitario';

export type Ocupacion = '1. Sin vínculo laboral' | '2. Con vínculo laboral';

export type ModalidadParticipacion =
  | '1. Ingresado'
  | '2. Ambulatorio'
  | '3. Pte. virtual';

export type CanalExpresion = 'presencial' | 'virtual';

export type ExpresionCreativaPresencial =
  | '1. Dibujo'
  | '2. Texto'
  | '3. Otra';

export type ExpresionCreativaVirtual =
  | '1. Dibujo en foto'
  | '2. Texto en foto'
  | '3. Otra en foto';

export interface Participante {
  id: string;
  /** 1. Obligatorio, primer campo del formulario */
  tipoParticipante: TipoParticipante;
  /** 2. Obligatorio */
  nombreCompleto: string;
  /** 3. Obligatorio (N.º de expediente / registro) */
  numeroHistoriaClinica: string;
  /** 4. Obligatorio (años cumplidos al momento del ingreso) */
  edad: number;
  /** 5. Obligatorio */
  sexo: Sexo;
  /** 6. Obligatorio */
  nivelEducativo: NivelEducativo;
  /** 7. Obligatorio */
  ocupacion: Ocupacion;
  /** 8. Obligatorio (Clasificación general por CIE-11) */
  diagnosticoIngreso: string;
  /** 9. Obligatorio */
  modalidadParticipacion: ModalidadParticipacion;
  /** 10. Opcional / condicional (mostrar "No aplica" si está vacío) */
  numeroHospitalizacion?: string;
  /** 11. Opcional */
  telefonoContacto?: string;
  /** 12. Opcional */
  medicoResponsable?: string;
  /** 13. Opcional */
  observacionesClinicas?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegistroSesion {
  id: string;
  /** Foreign Key -> Participantes.id (borrado en cascada) */
  pacienteId: string;
  /** Fecha ISO YYYY-MM-DD (sesiones semanales de jueves) */
  fechaSesion: string;
  /** Obligatorio */
  tituloObra: string;
  /** Obligatorio: presencial | virtual */
  canalExpresion: CanalExpresion;
  /** Aplica cuando canalExpresion === 'presencial' */
  expresionCreativaPresencial?: ExpresionCreativaPresencial;
  /** Aplica cuando canalExpresion === 'virtual' */
  expresionCreativaVirtual?: ExpresionCreativaVirtual;
  /** Cuantitativa discreta >= 1: veces que participa el sujeto en cada módulo */
  participaciones: number;
  /** Cuantitativa discreta >= 1: conjunto de expresiones recolectadas */
  registros: number;
  /** Cuantitativa discreta >= 1: número de sesión de arte-terapia */
  sesiones: number;
  /** Cuantitativa discreta >= 1: unidad de aprendizaje o temática */
  modulo: number;
  /** Cuantitativa discreta >= 1: ubicado inmediatamente debajo de modulo */
  ciclo: number;
  /** Cuantitativa discreta >= 1: total de participantes en esa sesión */
  numeroParticipantes: number;
  /** URI local o Data URL almacenada offline en IndexedDB */
  imagenUri?: string;
  /** Observaciones clínicas sobre la expresión */
  notasSesion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RespaldoClinicoJSON {
  version: string;
  app: 'Arte Terapia · HHA';
  hospital: 'Hospital Hermanos Ameijeiras';
  exportedAt: string;
  participantes: Participante[];
  registrosSesiones: RegistroSesion[];
}

export const OPCIONES_TIPO_PARTICIPANTE: TipoParticipante[] = [
  '1. Paciente',
  '2. Acompañante',
];

export const OPCIONES_SEXO: Sexo[] = [
  '1. Masculino',
  '2. Femenino',
];

export const OPCIONES_NIVEL_EDUCATIVO: NivelEducativo[] = [
  '1. Sin escolaridad',
  '2. Primaria incompleta',
  '3. Primaria completa',
  '4. Secundaria',
  '5. Universitario',
];

export const OPCIONES_OCUPACION: Ocupacion[] = [
  '1. Sin vínculo laboral',
  '2. Con vínculo laboral',
];

export const OPCIONES_MODALIDAD: ModalidadParticipacion[] = [
  '1. Ingresado',
  '2. Ambulatorio',
  '3. Pte. virtual',
];

export const OPCIONES_EXPRESION_PRESENCIAL: ExpresionCreativaPresencial[] = [
  '1. Dibujo',
  '2. Texto',
  '3. Otra',
];

export const OPCIONES_EXPRESION_VIRTUAL: ExpresionCreativaVirtual[] = [
  '1. Dibujo en foto',
  '2. Texto en foto',
  '3. Otra en foto',
];

/** Catálogo clínico de sugerencias frecuentes en Psiquiatría (CIE-11) */
export const SUGERENCIAS_CIE11: string[] = [
  '6A70 Trastorno depresivo de episodio único',
  '6A71 Trastorno depresivo recurrente',
  '6A60 Trastorno bipolar tipo I',
  '6A61 Trastorno bipolar tipo II',
  '6B00 Trastorno de ansiedad generalizada',
  '6B01 Trastorno de pánico',
  '6B40 Trastorno de estrés postraumático',
  '6B43 Trastorno de adaptación',
  '6A20 Esquizofrenia',
  '6A21 Trastorno esquizoafectivo',
  '6B20 Trastorno obsesivo-compulsivo',
  '6D10 Trastorno de la personalidad',
  '6C40 Trastorno por consumo de sustancias',
  'QE82 Acompañante / Familiar en apoyo terapéutico',
];

export function obtenerEtiquetaExpresion(registro: RegistroSesion): string {
  if (registro.canalExpresion === 'presencial') {
    return registro.expresionCreativaPresencial ?? '1. Dibujo';
  }
  return registro.expresionCreativaVirtual ?? '1. Dibujo en foto';
}

export function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'HH';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}
