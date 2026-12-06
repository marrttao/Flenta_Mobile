interface CodedError extends Error
{
    code: string;
}

interface CodedErrorLike
{
    code: string;
    message: string;
}



class ValidationError extends Error implements CodedError
{
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
  }
}



const PRIMARY_PREFIX = 'errors.';
const LEGACY_AUTH_PREFIX = 'auth.errors.';



function hasCode(error: unknown): error is CodedErrorLike
{
    if (typeof error !== 'object' || error === null) { return false; }

    const candidate = error as { code?: unknown; message?: unknown };
    return typeof candidate.code === 'string' && typeof candidate.message === 'string';
}



function resolveErrorMessage(error: unknown, translate: (key: string) => string, fallbackKey: string = 'errors.generic',): string
{
    if (hasCode(error))
    {
        const primaryKey = `${PRIMARY_PREFIX}${error.code}`;
        const translated = translate(primaryKey);
        if (translated !== primaryKey) { return translated; }

        const legacyKey = `${LEGACY_AUTH_PREFIX}${error.code}`;
        const legacyTranslated = translate(legacyKey);
        if (legacyTranslated !== legacyKey) { return legacyTranslated; }
    }

    if (error instanceof Error && error.message) { return error.message; }
    return translate(fallbackKey);
}



export type { CodedError };
export { ValidationError };

export { resolveErrorMessage };