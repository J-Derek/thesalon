/**
 * Expected, user-facing failure. `code` is an HttpsError code; `message` is safe to show.
 */
export class DomainError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
  }
}
