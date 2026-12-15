type SignUpDraft =
{
    fullName: string;
    dateOfBirth: string | null;
    phone: string;
    email: string;
    taxNumber: string;
};



type PersistedSignUpDraft = SignUpDraft;
const DRAFT_TTL_MS = 6 * 60 * 60 * 1000;



function toPersisted(draft: SignUpDraft): PersistedSignUpDraft
{
    return {
        fullName: draft.fullName,
        dateOfBirth: draft.dateOfBirth,
        phone: draft.phone,
        email: draft.email,
        taxNumber: draft.taxNumber,
    };
}

function parseStoredDraft(value: unknown, now = Date.now()): PersistedSignUpDraft | null
{
    if (!value || typeof value !== 'object' || Array.isArray(value)) { return null; }

    const { savedAt, draft } = value as Record<string, unknown>;
    if (typeof savedAt !== 'number' || !Number.isFinite(savedAt) || savedAt > now || now - savedAt > DRAFT_TTL_MS) { return null; }
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) { return null; }
    
    const fields = draft as Record<string, unknown>;
    if (typeof fields.fullName !== 'string' || typeof fields.phone !== 'string' || typeof fields.email !== 'string') { return null; }
    if (fields.dateOfBirth !== null && (typeof fields.dateOfBirth !== 'string' || !Number.isFinite(Date.parse(fields.dateOfBirth)))) { return null; }
    
    const taxNumber = typeof fields.taxNumber === 'string' ? fields.taxNumber : '';

    return toPersisted
    (
        {
            fullName: fields.fullName,
            dateOfBirth: fields.dateOfBirth as string | null,
            phone: fields.phone,
            email: fields.email,
            taxNumber,
        }
    );
}



export type { SignUpDraft };
export type { PersistedSignUpDraft };

export { DRAFT_TTL_MS };

export { toPersisted };
export { parseStoredDraft };