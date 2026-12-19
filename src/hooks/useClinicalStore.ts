import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAllClinicalData,
  deleteParticipanteCascade,
  deleteRegistroSesion,
  generateUuid,
  getAllParticipantes,
  getAllRegistros,
  mergeClinicalData,
  replaceAllClinicalData,
  restoreSampleData,
  saveParticipante,
  saveRegistroSesion,
  seedIfFirstLaunch,
} from '../db/localDatabase';
import { Participante, RegistroSesion } from '../types/clinical';

export type ParticipanteInput = Omit<Participante, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

export type RegistroInput = Omit<RegistroSesion, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

export function useClinicalStore() {
  const [participantes, setParticipantes] = useState<Participante[]>([]);
  const [registros, setRegistros] = useState<RegistroSesion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [pList, rList] = await Promise.all([getAllParticipantes(), getAllRegistros()]);
      setParticipantes(pList);
      setRegistros(rList);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudieron cargar los datos locales.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await seedIfFirstLaunch();
        if (active) await refresh();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Error al inicializar el almacenamiento local.'
          );
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  const upsertParticipante = useCallback(
    async (input: ParticipanteInput): Promise<Participante> => {
      const now = new Date().toISOString();
      const existing = input.id
        ? participantes.find((p) => p.id === input.id)
        : undefined;
      const entity: Participante = {
        ...input,
        id: existing?.id ?? generateUuid(),
        numeroHospitalizacion: input.numeroHospitalizacion?.trim() ?? '',
        telefonoContacto: input.telefonoContacto?.trim() ?? '',
        medicoResponsable: input.medicoResponsable?.trim() ?? '',
        observacionesClinicas: input.observacionesClinicas?.trim() ?? '',
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await saveParticipante(entity);
      await refresh();
      return entity;
    },
    [participantes, refresh]
  );

  const removeParticipante = useCallback(
    async (participanteId: string): Promise<void> => {
      await deleteParticipanteCascade(participanteId);
      await refresh();
    },
    [refresh]
  );

  const upsertRegistro = useCallback(
    async (input: RegistroInput): Promise<RegistroSesion> => {
      const now = new Date().toISOString();
      const existing = input.id ? registros.find((r) => r.id === input.id) : undefined;
      const entity: RegistroSesion = {
        ...input,
        id: existing?.id ?? generateUuid(),
        expresionCreativaPresencial:
          input.canalExpresion === 'presencial'
            ? input.expresionCreativaPresencial ?? '1. Dibujo'
            : undefined,
        expresionCreativaVirtual:
          input.canalExpresion === 'virtual'
            ? input.expresionCreativaVirtual ?? '1. Dibujo en foto'
            : undefined,
        participaciones: Math.max(1, Math.round(Number(input.participaciones) || 1)),
        registros: Math.max(1, Math.round(Number(input.registros) || 1)),
        sesiones: Math.max(1, Math.round(Number(input.sesiones) || 1)),
        modulo: Math.max(1, Math.round(Number(input.modulo) || 1)),
        ciclo: Math.max(1, Math.round(Number(input.ciclo) || 1)),
        numeroParticipantes: Math.max(
          1,
          Math.round(Number(input.numeroParticipantes) || 1)
        ),
        notasSesion: input.notasSesion?.trim() ?? '',
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await saveRegistroSesion(entity);
      await refresh();
      return entity;
    },
    [registros, refresh]
  );

  const removeRegistro = useCallback(
    async (registroId: string): Promise<void> => {
      await deleteRegistroSesion(registroId);
      await refresh();
    },
    [refresh]
  );

  const importBackup = useCallback(
    async (
      nextParticipantes: Participante[],
      nextRegistros: RegistroSesion[],
      mode: 'merge' | 'replace'
    ) => {
      if (mode === 'replace') {
        await replaceAllClinicalData(nextParticipantes, nextRegistros);
      } else {
        await mergeClinicalData(nextParticipantes, nextRegistros);
      }
      await refresh();
    },
    [refresh]
  );

  const clearAll = useCallback(async () => {
    await clearAllClinicalData();
    await refresh();
  }, [refresh]);

  const loadSampleData = useCallback(async () => {
    await restoreSampleData();
    await refresh();
  }, [refresh]);

  const registrosCountByParticipante = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of registros) {
      counts.set(r.pacienteId, (counts.get(r.pacienteId) ?? 0) + 1);
    }
    return counts;
  }, [registros]);

  const participantesById = useMemo(() => {
    return new Map(participantes.map((p) => [p.id, p]));
  }, [participantes]);

  return {
    participantes,
    registros,
    participantesById,
    registrosCountByParticipante,
    loading,
    error,
    upsertParticipante,
    removeParticipante,
    upsertRegistro,
    removeRegistro,
    importBackup,
    clearAll,
    loadSampleData,
    refresh,
  };
}
