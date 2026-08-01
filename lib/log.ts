type Level = 'info' | 'warn' | 'error'

function write(level: Level, message: string, meta?: Record<string, unknown>): void {
  const entry = { level, message, time: new Date().toISOString(), ...meta }
  // The single sanctioned console call in the codebase.
  console[level === 'info' ? 'log' : level](JSON.stringify(entry))
}

/** Structured JSON-lines logger. Never log sensitive values (passwords, tokens). */
export const log = {
  info: (message: string, meta?: Record<string, unknown>) => write('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => write('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown>) => write('error', message, meta),
}
