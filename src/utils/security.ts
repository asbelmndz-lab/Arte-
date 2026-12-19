/**
 * Seguridad y privacidad clínica local:
 * - Bloqueo opcional con PIN (hash SHA-256 con salt aleatorio vía Web Crypto API).
 * - Autenticación biométrica opcional del dispositivo (WebAuthn platform authenticator)
 *   cuando está soportada por el navegador Android / iOS / Desktop.
 */

const SECURITY_KEY = 'arte_terapia_hha_security_v1';

export interface SecurityConfig {
  pinEnabled: boolean;
  pinSalt: string;
  pinHash: string;
  biometricEnabled: boolean;
  biometricCredentialId?: string;
  updatedAt: string;
}

const DEFAULT_CONFIG: SecurityConfig = {
  pinEnabled: false,
  pinSalt: '',
  pinHash: '',
  biometricEnabled: false,
  updatedAt: '',
};

export function loadSecurityConfig(): SecurityConfig {
  try {
    const raw = localStorage.getItem(SECURITY_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<SecurityConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function saveSecurityConfig(config: SecurityConfig): void {
  localStorage.setItem(SECURITY_KEY, JSON.stringify(config));
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(base64url: string): Uint8Array {
  const padded = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const payload = `${salt}:${pin}:HHA_ARTE_TERAPIA`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return bytesToHex(new Uint8Array(digest));
  }
  // Fallback determinístico si Web Crypto no está disponible en contexto no-HTTPS
  let hash = 5381;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash * 33) ^ payload.charCodeAt(i);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export async function enablePinLock(pin: string): Promise<SecurityConfig> {
  const saltBytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(saltBytes);
  } else {
    for (let i = 0; i < saltBytes.length; i++) {
      saltBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const salt = bytesToHex(saltBytes);
  const pinHash = await hashPin(pin, salt);
  const current = loadSecurityConfig();
  const next: SecurityConfig = {
    ...current,
    pinEnabled: true,
    pinSalt: salt,
    pinHash,
    updatedAt: new Date().toISOString(),
  };
  saveSecurityConfig(next);
  return next;
}

export function disablePinLock(): SecurityConfig {
  const next: SecurityConfig = {
    ...DEFAULT_CONFIG,
    updatedAt: new Date().toISOString(),
  };
  saveSecurityConfig(next);
  return next;
}

export async function verifyPin(pin: string): Promise<boolean> {
  const config = loadSecurityConfig();
  if (!config.pinEnabled || !config.pinHash) return true;
  const candidate = await hashPin(pin, config.pinSalt);
  return candidate === config.pinHash;
}

export async function isBiometricAvailable(): Promise<boolean> {
  try {
    if (
      typeof window === 'undefined' ||
      !window.PublicKeyCredential ||
      !navigator.credentials
    ) {
      return false;
    }
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerBiometric(): Promise<{ ok: boolean; message: string; config?: SecurityConfig }> {
  try {
    const available = await isBiometricAvailable();
    if (!available) {
      return {
        ok: false,
        message: 'Este dispositivo no tiene autenticación biométrica del sistema disponible en este navegador.',
      };
    }

    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'Arte Terapia · HHA' },
        user: {
          id: userId,
          name: 'clinico@hha.local',
          displayName: 'Equipo Clínico HHA',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return { ok: false, message: 'No se completó el registro biométrico.' };
    }

    const current = loadSecurityConfig();
    const next: SecurityConfig = {
      ...current,
      biometricEnabled: true,
      biometricCredentialId: bufferToBase64Url(credential.rawId),
      updatedAt: new Date().toISOString(),
    };
    saveSecurityConfig(next);
    return { ok: true, message: 'Acceso biométrico activado correctamente.', config: next };
  } catch {
    return {
      ok: false,
      message: 'Registro biométrico cancelado o restringido por el entorno actual.',
    };
  }
}

export function disableBiometric(): SecurityConfig {
  const current = loadSecurityConfig();
  const next: SecurityConfig = {
    ...current,
    biometricEnabled: false,
    biometricCredentialId: undefined,
    updatedAt: new Date().toISOString(),
  };
  saveSecurityConfig(next);
  return next;
}

export async function verifyBiometric(): Promise<boolean> {
  try {
    const config = loadSecurityConfig();
    if (!config.biometricEnabled || !config.biometricCredentialId) return false;
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const credIdBytes = base64UrlToBytes(config.biometricCredentialId);
    const allowId = credIdBytes.buffer.slice(
      credIdBytes.byteOffset,
      credIdBytes.byteOffset + credIdBytes.byteLength
    ) as ArrayBuffer;

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: allowId,
            type: 'public-key',
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });
    return Boolean(assertion);
  } catch {
    return false;
  }
}
