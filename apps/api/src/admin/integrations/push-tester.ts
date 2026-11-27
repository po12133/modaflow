import type { PushConfig } from '../../integrations/integration-config.js';
import { accessToken, FcmAuthError, sendToToken } from '../../push/fcm-client.js';
import type { TestResult } from './integration-testers.js';

const PROBE_TOKEN = 'modaflow-connection-test-token-000000';

export async function testPush(cfg: PushConfig): Promise<TestResult> {
  if (cfg.serviceAccount.projectId !== cfg.client.projectId) {
    return {
      ok: false,
      message: `La cuenta de servicio es del proyecto "${cfg.serviceAccount.projectId}", pero el ID de proyecto es "${cfg.client.projectId}".`,
    };
  }
  try {
    const bearer = await accessToken(cfg.serviceAccount);
    const { outcome, status } = await sendToToken(cfg.client.projectId, bearer, PROBE_TOKEN, { title: 'Prueba', body: 'Prueba', link: null }, true);
    if (outcome === 'invalid-token')
      return { ok: true, message: `Conexión correcta con Firebase Cloud Messaging en "${cfg.client.projectId}". No se envió ninguna notificación.` };
    if (status === 403)
      return {
        ok: false,
        message: 'La cuenta de servicio no tiene permiso para enviar mensajes, o la API "Firebase Cloud Messaging API" no está habilitada en Google Cloud.',
      };
    return { ok: false, message: `Firebase respondió con un error inesperado (HTTP ${status}).` };
  } catch (error) {
    if (error instanceof FcmAuthError) return { ok: false, message: error.message };
    return { ok: false, message: 'No se pudo conectar con Google. Revisa la conexión a internet del servidor.' };
  }
}
