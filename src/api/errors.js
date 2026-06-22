// Erros de domínio padronizados + mapeamento para HTTP.
// Formato de resposta (Constituição, Princípio V): { "error": { "code", "message" } }.
// Módulo "folha": não importa nada do projeto, para poder ser usado por qualquer camada.

export const ErrorCodes = Object.freeze({
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_STATUS: 'INVALID_STATUS',
  INVALID_PRIORITY: 'INVALID_PRIORITY',
  NOT_FOUND: 'NOT_FOUND',
});

const HTTP_BY_CODE = Object.freeze({
  VALIDATION_ERROR: 400,
  INVALID_STATUS: 422,
  INVALID_PRIORITY: 422,
  NOT_FOUND: 404,
});

export class DomainError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
    this.status = HTTP_BY_CODE[code] ?? 400;
  }
}

// Converte qualquer erro em { status, body } pronto para a resposta HTTP.
export function toErrorResponse(err) {
  if (err instanceof DomainError) {
    return { status: err.status, body: { error: { code: err.code, message: err.message } } };
  }
  return {
    status: 500,
    body: { error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor.' } },
  };
}
