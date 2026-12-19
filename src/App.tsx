import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Images,
  Lock,
  Shield,
  UserPlus,
  Users,
  WifiOff,
} from 'lucide-react';
import { Participante, RegistroSesion } from './types/clinical';
import { useClinicalStore } from './hooks/useClinicalStore';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { loadSecurityConfig, SecurityConfig } from './utils/security';
import { buildBackupPayload } from './db/localDatabase';
import {
  exportBackupJson,
  exportParticipantesCsv,
  exportSesionesCsv,
} from './utils/exportImport';
import { PinLockScreen } from './components/PinLockScreen';
import { ParticipantsListView } from './components/ParticipantsListView';
import { ParticipantFormModal } from './components/ParticipantFormModal';
import { ParticipantDetailView } from './components/ParticipantDetailView';
import { SessionFormModal } from './components/SessionFormModal';
import { GalleryView } from './components/GalleryView';
import { ArtworkLightboxModal } from './components/ArtworkLightboxModal';
import { StatisticsView } from './components/StatisticsView';
import { SecurityBackupView } from './components/SecurityBackupView';

type MainTab = 'participantes' | 'galeria' | 'estadisticas' | 'seguridad';

type ActiveRoute =
  | { view: 'tab'; tab: MainTab }
  | { view: 'participante_detail'; participanteId: string }
  | { view: 'participante_form'; editing?: Participante | null; returnToId?: string }
  | {
      view: 'sesion_form';
      preselectedParticipanteId?: string;
      editing?: RegistroSesion | null;
      returnToTab?: MainTab;
      returnToParticipanteId?: string;
    };

export default function App() {
  const {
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
  } = useClinicalStore();

  const isOnline = useOnlineStatus();

  const [securityConfig, setSecurityConfig] = useState<SecurityConfig>(() =>
    loadSecurityConfig()
  );
  const [isLocked, setIsLocked] = useState<boolean>(() => loadSecurityConfig().pinEnabled);

  const [route, setRoute] = useState<ActiveRoute>({ view: 'tab', tab: 'participantes' });
  const [lightboxRegistro, setLightboxRegistro] = useState<RegistroSesion | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3400);
  };

  const activeTab: MainTab = useMemo(() => {
    if (route.view === 'tab') return route.tab;
    if (route.view === 'sesion_form' && route.returnToTab) return route.returnToTab;
    return 'participantes';
  }, [route]);

  const handleExportJson = async () => {
    const payload = await buildBackupPayload();
    exportBackupJson(payload);
    notify('Respaldo JSON descargado en el dispositivo.');
  };

  const handleExportParticipantesCsv = () => {
    exportParticipantesCsv(participantes);
    notify('Archivo CSV de participantes descargado.');
  };

  const handleExportSesionesCsv = () => {
    exportSesionesCsv(participantes, registros);
    notify('Archivo CSV de sesiones de jueves descargado.');
  };

  const openNewParticipante = () => {
    setRoute({ view: 'participante_form', editing: null });
  };

  const openNewSession = (participanteId?: string, fromTab?: MainTab) => {
    if (participantes.length === 0) {
      notify('Primero registra al menos un participante.');
      setRoute({ view: 'participante_form', editing: null });
      return;
    }
    setRoute({
      view: 'sesion_form',
      preselectedParticipanteId: participanteId,
      editing: null,
      returnToTab: fromTab,
      returnToParticipanteId: fromTab ? undefined : participanteId,
    });
  };

  if (isLocked && securityConfig.pinEnabled) {
    return (
      <PinLockScreen
        config={securityConfig}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  const navItems: Array<{ id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'participantes', label: 'Participantes', icon: Users },
    { id: 'galeria', label: 'Galería', icon: Images },
    { id: 'estadisticas', label: 'Estadísticas', icon: BarChart3 },
    { id: 'seguridad', label: 'Seguridad', icon: Shield },
  ];

  const currentDetailParticipant =
    route.view === 'participante_detail'
      ? participantesById.get(route.participanteId)
      : undefined;

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-900">
      {/* Top Bar — 3-Zone Contract on Desktop, Compact App Bar on Mobile */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setRoute({ view: 'tab', tab: 'participantes' })}
            className="font-display text-lg font-bold tracking-tight text-teal-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg"
          >
            Arte Terapia · HHA
          </button>

          {/* Zone 2: 4 clean single-line text nav links (tablet/desktop) */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Navegación principal"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id && route.view === 'tab';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute({ view: 'tab', tab: item.id })}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-teal-600 text-teal-800 font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={openNewParticipante}
              className="hidden md:inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-700 whitespace-nowrap shrink-0"
            >
              <UserPlus className="h-4 w-4" />
              Nuevo participante
            </button>

            {securityConfig.pinEnabled && (
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                aria-label="Bloquear aplicación"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 md:hidden"
              >
                <Lock className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 lg:px-8">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
            Cargando registros clínicos locales...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
          >
            {error}
          </div>
        ) : route.view === 'participante_form' ? (
          <ParticipantFormModal
            initialData={route.editing}
            onSave={async (input) => {
              const saved = await upsertParticipante(input);
              notify(
                route.editing
                  ? 'Ficha del participante actualizada.'
                  : 'Participante guardado en almacenamiento local.'
              );
              setRoute({ view: 'participante_detail', participanteId: saved.id });
            }}
            onCancel={() => {
              if (route.returnToId) {
                setRoute({ view: 'participante_detail', participanteId: route.returnToId });
              } else {
                setRoute({ view: 'tab', tab: 'participantes' });
              }
            }}
          />
        ) : route.view === 'sesion_form' ? (
          <SessionFormModal
            participantes={participantes}
            preselectedParticipanteId={route.preselectedParticipanteId}
            initialRegistro={route.editing}
            onSave={async (input) => {
              const saved = await upsertRegistro(input);
              notify(
                route.editing
                  ? 'Registro de sesión actualizado.'
                  : 'Expresión de jueves guardada correctamente.'
              );
              if (route.returnToTab) {
                setRoute({ view: 'tab', tab: route.returnToTab });
              } else {
                setRoute({
                  view: 'participante_detail',
                  participanteId: saved.pacienteId,
                });
              }
            }}
            onCancel={() => {
              if (route.returnToParticipanteId) {
                setRoute({
                  view: 'participante_detail',
                  participanteId: route.returnToParticipanteId,
                });
              } else if (route.returnToTab) {
                setRoute({ view: 'tab', tab: route.returnToTab });
              } else {
                setRoute({ view: 'tab', tab: 'participantes' });
              }
            }}
          />
        ) : route.view === 'participante_detail' && currentDetailParticipant ? (
          <ParticipantDetailView
            participante={currentDetailParticipant}
            registros={registros.filter(
              (r) => r.pacienteId === currentDetailParticipant.id
            )}
            onBack={() => setRoute({ view: 'tab', tab: 'participantes' })}
            onEditParticipante={(p) =>
              setRoute({
                view: 'participante_form',
                editing: p,
                returnToId: p.id,
              })
            }
            onDeleteParticipante={async (id) => {
              await removeParticipante(id);
              notify('Participante y sus registros eliminados.');
              setRoute({ view: 'tab', tab: 'participantes' });
            }}
            onAddRegistro={(p) => openNewSession(p.id)}
            onEditRegistro={(r) =>
              setRoute({
                view: 'sesion_form',
                editing: r,
                preselectedParticipanteId: r.pacienteId,
                returnToParticipanteId: r.pacienteId,
              })
            }
            onDeleteRegistro={async (regId) => {
              await removeRegistro(regId);
              notify('Registro de sesión eliminado.');
            }}
            onOpenLightbox={(reg) => setLightboxRegistro(reg)}
          />
        ) : activeTab === 'galeria' ? (
          <GalleryView
            registros={registros}
            participantesById={participantesById}
            onOpenLightbox={(reg) => setLightboxRegistro(reg)}
            onAddRegistro={() => openNewSession(undefined, 'galeria')}
          />
        ) : activeTab === 'estadisticas' ? (
          <StatisticsView
            participantes={participantes}
            registros={registros}
            onExportJson={handleExportJson}
            onExportParticipantesCsv={handleExportParticipantesCsv}
            onExportSesionesCsv={handleExportSesionesCsv}
          />
        ) : activeTab === 'seguridad' ? (
          <SecurityBackupView
            securityConfig={securityConfig}
            participantesCount={participantes.length}
            registrosCount={registros.length}
            onSecurityChange={(next) => setSecurityConfig(next)}
            onLockNow={() => setIsLocked(true)}
            onExportJson={handleExportJson}
            onExportParticipantesCsv={handleExportParticipantesCsv}
            onExportSesionesCsv={handleExportSesionesCsv}
            onImportBackup={importBackup}
            onClearAll={clearAll}
            onRestoreSamples={loadSampleData}
            onNotify={notify}
          />
        ) : (
          <ParticipantsListView
            participantes={participantes}
            registrosCountByParticipante={registrosCountByParticipante}
            onSelectParticipante={(p) =>
              setRoute({ view: 'participante_detail', participanteId: p.id })
            }
            onQuickAddThursday={(p) => openNewSession(p.id, 'participantes')}
            onNewParticipante={openNewParticipante}
          />
        )}
      </main>

      {/* Mobile Floating Action Button (FAB) on Participants screen */}
      {route.view === 'tab' && route.tab === 'participantes' && (
        <button
          type="button"
          onClick={openNewParticipante}
          className="fixed bottom-20 right-4 z-30 inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-teal-600 px-5 text-sm font-semibold text-white shadow-lg shadow-teal-900/20 transition-transform active:scale-95 md:hidden"
        >
          <UserPlus className="h-5 w-5" />
          Nuevo Participante
        </button>
      )}

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute({ view: 'tab', tab: item.id })}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Real Offline Connectivity Banner (only visible when browser goes offline) */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 left-4 z-40 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-md md:bottom-4"
        >
          <WifiOff className="h-4 w-4" />
          Modo sin conexión — Guardando localmente en el dispositivo
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg md:bottom-6"
        >
          {toast}
        </div>
      )}

      {/* Artwork Lightbox Modal */}
      {lightboxRegistro && (
        <ArtworkLightboxModal
          registro={lightboxRegistro}
          participante={participantesById.get(lightboxRegistro.pacienteId)}
          onClose={() => setLightboxRegistro(null)}
          onViewParticipante={(p) =>
            setRoute({ view: 'participante_detail', participanteId: p.id })
          }
          onEdit={(r) =>
            setRoute({
              view: 'sesion_form',
              editing: r,
              preselectedParticipanteId: r.pacienteId,
              returnToParticipanteId: r.pacienteId,
            })
          }
        />
      )}
    </div>
  );
}
