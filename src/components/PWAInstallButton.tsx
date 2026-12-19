import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 font-medium text-white transition-colors hover:bg-teal-700 active:scale-[0.98] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[44px] px-3.5 text-xs' : 'min-h-[48px] px-5 text-sm'
        }`}
      >
        <Download className="h-4 w-4" />
        Instalar en dispositivo
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 transition-colors hover:border-teal-300 hover:text-teal-700 whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[44px] px-3.5 text-xs' : 'min-h-[48px] px-5 text-sm'
        }`}
      >
        <Smartphone className="h-4 w-4 text-teal-600" />
        {isIOS ? 'Instalar en iOS' : 'Instalar app offline'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-guide-title" className="text-lg font-semibold text-slate-900">
                  Instalar Arte Terapia · HHA
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Funciona 100% sin conexión en sala una vez instalada en la pantalla de inicio.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700">
                <li>1. Toca el botón Compartir en la barra inferior de Safari.</li>
                <li>2. Desplázate y selecciona Añadir a la pantalla de inicio.</li>
                <li>3. Confirma con Añadir para abrir la app a pantalla completa.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700">
                <li>1. Abre el menú de Chrome en Android (tres puntos en la esquina superior).</li>
                <li>2. Toca Instalar aplicación o Añadir a pantalla de inicio.</li>
                <li>3. Quedará disponible offline junto a tus demás aplicaciones clínicas.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-teal-600 text-sm font-medium text-white hover:bg-teal-700"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
