import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { buildExportDocument } from './exportDocument.js';
import type { ExportFormat, ExportPayloadPage, ExportScope } from './exportPayload.js';

/**
 * 异步导出任务的持久化与执行。
 *
 * 任务行只存结果字节（bytea）与状态，不把导出产物混进图片资产命名空间；
 * 24h 过期，创建新任务时顺带清理过期行。
 */

export type ExportJobStatus = 'queued' | 'running' | 'succeeded' | 'failed';

export type ExportJobRecord = {
  id: string;
  board_id: string;
  format: ExportFormat;
  scope: ExportScope;
  status: ExportJobStatus;
  progress: number;
  page_count: number;
  file_name: string;
  mime_type: string;
  result_size: number | null;
  error_code: string | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
  expires_at: Date;
};

export type ExportJobFile = {
  file_name: string;
  mime_type: string;
  result_size: number | null;
  status: ExportJobStatus;
  result_bytes: Buffer | null;
};

export const EXPORT_JOB_TTL_MS = 24 * 60 * 60 * 1000;

export const mimeTypeOfExport = (format: ExportFormat): string =>
  format === 'pptx'
    ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    : 'application/pdf';

const JOB_COLUMNS = `id, board_id, format, scope, status, progress, page_count, file_name, mime_type,
  result_size, error_code, error_message, created_at, updated_at, expires_at`;

export async function cleanupExpiredExportJobs(): Promise<void> {
  try {
    await pool.query('delete from export_jobs where expires_at < now()');
  } catch (err) {
    logger.warn({ err: err instanceof Error ? err.message : String(err) }, 'cleanup expired export jobs failed');
  }
}

export async function createExportJob(input: {
  boardId: string;
  format: ExportFormat;
  scope: ExportScope;
  fileName: string;
  pageCount: number;
  userId: string | null;
  guestId: string | null;
  shareLinkId: string | null;
}): Promise<ExportJobRecord> {
  const { rows } = await pool.query<ExportJobRecord>(
    `insert into export_jobs
       (board_id, format, scope, status, progress, page_count, file_name, mime_type,
        created_by_user, created_by_guest, share_link_id, expires_at)
     values ($1, $2, $3, 'queued', 0, $4, $5, $6, $7, $8, $9, $10)
     returning ${JOB_COLUMNS}`,
    [
      input.boardId,
      input.format,
      input.scope,
      input.pageCount,
      input.fileName,
      mimeTypeOfExport(input.format),
      input.userId,
      input.guestId,
      input.shareLinkId,
      new Date(Date.now() + EXPORT_JOB_TTL_MS),
    ],
  );
  const row = rows[0];
  if (!row) throw new Error('export job insert returned no row');
  return row;
}

export async function getExportJob(boardId: string, jobId: string): Promise<ExportJobRecord | null> {
  const { rows } = await pool.query<ExportJobRecord>(
    `select ${JOB_COLUMNS} from export_jobs
      where id = $1 and board_id = $2 and expires_at > now()`,
    [jobId, boardId],
  );
  return rows[0] ?? null;
}

export async function getExportJobFile(boardId: string, jobId: string): Promise<ExportJobFile | null> {
  const { rows } = await pool.query<ExportJobFile>(
    `select file_name, mime_type, result_size, status, result_bytes
       from export_jobs
      where id = $1 and board_id = $2 and expires_at > now()`,
    [jobId, boardId],
  );
  return rows[0] ?? null;
}

async function markRunning(jobId: string): Promise<void> {
  await pool.query(
    `update export_jobs set status = 'running', progress = 1, updated_at = now()
      where id = $1 and status = 'queued'`,
    [jobId],
  );
}

async function updateProgress(jobId: string, progress: number): Promise<void> {
  await pool.query(
    `update export_jobs set progress = greatest(progress, $2), updated_at = now()
      where id = $1 and status = 'running'`,
    [jobId, Math.max(1, Math.min(100, progress))],
  );
}

async function markSucceeded(
  jobId: string,
  result: Buffer,
  pageCount: number,
): Promise<void> {
  await pool.query(
    `update export_jobs
        set status = 'succeeded', progress = 100, result_bytes = $2, result_size = $3,
            page_count = $4, error_code = null, error_message = null, updated_at = now()
      where id = $1`,
    [jobId, result, result.byteLength, pageCount],
  );
}

async function markFailed(jobId: string, code: string, message: string): Promise<void> {
  await pool.query(
    `update export_jobs
        set status = 'failed', error_code = $2, error_message = $3, updated_at = now()
      where id = $1`,
    [jobId, code, message],
  );
}

/**
 * 在 API 进程内执行任务。调用方已经返回 202，所以这里的异常不能再抛给请求；
 * 所有失败都落库成 `failed + error_message`，前端轮询时给出明确原因。
 */
export async function runExportJob(
  jobId: string,
  format: ExportFormat,
  pages: readonly ExportPayloadPage[],
): Promise<void> {
  try {
    await markRunning(jobId);
    const result = await buildExportDocument(format, pages, (progress) => {
      void updateProgress(jobId, progress).catch((err) => {
        logger.warn({ err: err instanceof Error ? err.message : String(err), jobId }, 'update export progress failed');
      });
    });
    await markSucceeded(jobId, result, pages.length);
  } catch (err) {
    logger.warn(
      { err: err instanceof Error ? err.message : String(err), jobId, format },
      'export job failed',
    );
    try {
      await markFailed(
        jobId,
        'EXPORT_RENDER_FAILED',
        '导出文件生成失败，请稍后重试；若持续失败请减少 Frame 数量或联系管理员',
      );
    } catch (updateError) {
      logger.error(
        { err: updateError instanceof Error ? updateError.message : String(updateError), jobId },
        'mark export job failed failed',
      );
    }
  }
}
