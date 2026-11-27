import { randomUUID } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import { DeleteObjectsCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { z } from 'zod';
import { createAnthropicClient, usesOfficialApi } from '../../ai/anthropic-client.js';
import { requestStructured } from '../../ai/structured-request.js';
import { AI_PROVIDERS } from '../../integrations/ai-providers.js';
import type { AiConfig, EmailConfig, StorageConfig } from '../../integrations/integration-config.js';
import { fromHeader, smtpTransport } from '../../mail/mail.service.js';
import { publicObjectUrl } from '../../storage/object-url.js';
import { s3Clients } from '../../storage/storage.service.js';

export interface TestResult {
  ok: boolean;
  message: string;
}

const NETWORK = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ECONNRESET|TimeoutError/;

function s3Message(error: unknown): string {
  const e = error as { name?: string; code?: string; message?: string };
  if (e.name === 'NoSuchBucket') return 'El bucket no existe en ese proveedor.';
  if (['InvalidAccessKeyId', 'SignatureDoesNotMatch', 'AccessDenied', 'Forbidden', 'InvalidClientTokenId'].includes(e.name ?? ''))
    return 'Las credenciales no son válidas o no tienen permiso de escritura en el bucket.';
  if (NETWORK.test(`${e.name} ${e.code} ${e.message}`)) return 'No se pudo conectar con el endpoint. Revisa la URL y que sea accesible desde el servidor.';
  return `El proveedor S3 rechazó la prueba (${e.name ?? 'error desconocido'}).`;
}

async function readsPublicly(url: string): Promise<boolean> {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(10_000) })).ok;
  } catch {
    return false;
  }
}

export async function testStorage(cfg: StorageConfig): Promise<TestResult> {
  const { client, signer } = s3Clients(cfg);
  const Key = `${cfg.keyPrefix}platform/healthcheck/${randomUUID()}.txt`;
  try {
    await client.send(new PutObjectCommand({ Bucket: cfg.bucket, Key, Body: 'ModaFlow', ContentType: 'text/plain' }));
    const publicRead = cfg.publicUrls ? await readsPublicly(publicObjectUrl(cfg, Key.slice(cfg.keyPrefix.length))) : true;
    await client.send(new DeleteObjectsCommand({ Bucket: cfg.bucket, Delete: { Objects: [{ Key }], Quiet: true } }));
    if (!publicRead)
      return {
        ok: false,
        message:
          'Se pudo subir, pero el bucket no permite lectura pública: las imágenes no se verían. Hazlo público en tu proveedor o desactiva "Imágenes públicas".',
      };
    return { ok: true, message: `Conexión correcta: se subió y borró un archivo de prueba en "${cfg.bucket}/${cfg.keyPrefix}".` };
  } catch (error) {
    return { ok: false, message: s3Message(error) };
  } finally {
    client.destroy();
    signer.destroy();
  }
}

const PROBE_SCHEMA = z.object({ ok: z.boolean() });

async function probeCustomProvider(cfg: AiConfig): Promise<TestResult> {
  const res = await requestStructured(createAnthropicClient(cfg, { timeout: 30_000, maxRetries: 0 }), cfg, {
    model: cfg.model,
    maxTokens: 256,
    system: 'Prueba de conexión.',
    content: [{ type: 'text', text: 'Devuelve ok con valor true.' }],
    schema: PROBE_SCHEMA,
  });
  if (!res.parsed)
    return {
      ok: false,
      message: `${AI_PROVIDERS[cfg.provider].label} respondió, pero no con el JSON que necesita el reconocimiento de prendas. Prueba otro modelo.`,
    };
  return {
    ok: true,
    message: `Conexión correcta con ${AI_PROVIDERS[cfg.provider].label}: el modelo ${res.model || cfg.model} respondió en el formato que usa el reconocimiento de prendas.`,
  };
}

function aiMessage(error: unknown, cfg: AiConfig): string {
  const who = AI_PROVIDERS[cfg.provider].label;
  if (error instanceof Anthropic.AuthenticationError) return `La llave no es válida para ${who}.`;
  if (error instanceof Anthropic.PermissionDeniedError) return `La llave no tiene permiso para usar ${who}.`;
  if (error instanceof Anthropic.NotFoundError) return `El modelo "${cfg.model}" no existe o no está disponible en ${who}.`;
  if (error instanceof Anthropic.APIConnectionError) return `No se pudo conectar con ${who}.`;
  if (error instanceof Anthropic.BadRequestError) return `${who} rechazó la petición: ${error.message.slice(0, 200)}`;
  return `${who} rechazó la prueba. Revisa la llave y el modelo.`;
}

export async function testAi(cfg: AiConfig): Promise<TestResult> {
  try {
    if (!usesOfficialApi(cfg)) return await probeCustomProvider(cfg);
    const model = await createAnthropicClient(cfg, { timeout: 15_000, maxRetries: 0 }).models.retrieve(cfg.model);
    return { ok: true, message: `Llave válida. Modelo disponible: ${model.display_name || cfg.model}.` };
  } catch (error) {
    return { ok: false, message: aiMessage(error, cfg) };
  }
}

function smtpMessage(error: unknown): string {
  const code = (error as { code?: string }).code ?? '';
  if (code === 'EAUTH') return 'Usuario o contraseña SMTP incorrectos.';
  if (['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS'].includes(code))
    return 'No se pudo conectar con el servidor SMTP. Revisa servidor, puerto y si usa conexión segura (465) o STARTTLS (587).';
  if (code === 'EENVELOPE') return 'El servidor rechazó el remitente o el destinatario.';
  return 'El servidor SMTP rechazó la prueba.';
}

export async function testEmail(cfg: EmailConfig, to: string): Promise<TestResult> {
  const transport = smtpTransport(cfg);
  try {
    await transport.verify();
    await transport.sendMail({
      from: fromHeader(cfg),
      to,
      subject: 'Prueba de correo de ModaFlow',
      text: 'Este es un correo de prueba enviado desde el panel de administración de ModaFlow. Si lo recibes, la configuración SMTP funciona.',
    });
    return { ok: true, message: `Correo de prueba enviado a ${to}.` };
  } catch (error) {
    return { ok: false, message: smtpMessage(error) };
  } finally {
    transport.close();
  }
}
