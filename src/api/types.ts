interface AuthRequestOptions
{
    method?: string;
    body?: unknown;
    idempotencyKey?: string;
    otp?: { id: string; code: string };
    signal?: AbortSignal;
}
type AuthRequest = <T>(path: string, options?: AuthRequestOptions) => Promise<T>;

export type { AuthRequest, AuthRequestOptions };



interface ApiRequestOptions extends AuthRequestOptions { token?: string; }
type ApiRequest = <T>(path: string, options?: ApiRequestOptions) => Promise<T>;

export type { ApiRequestOptions, ApiRequest };