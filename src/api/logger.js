// Logger estruturado (JSON) — Constituição, Princípio V (Observabilidade).

export function log(event, data = {}) {
  process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), level: 'info', event, ...data }) + '\n');
}

export function logError(event, err, data = {}) {
  process.stderr.write(
    JSON.stringify({
      ts: new Date().toISOString(),
      level: 'error',
      event,
      message: err?.message,
      code: err?.code,
      ...data,
    }) + '\n',
  );
}
