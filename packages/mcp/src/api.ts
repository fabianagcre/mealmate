/** Cliente mínimo de la API REST de MealMate (`/api/v1`). */
export interface Api {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: unknown): Promise<T>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function httpApi(baseUrl = process.env.MEALMATE_API_URL ?? 'http://localhost:3000/api/v1', fetchFn: typeof fetch = fetch): Api {
  const call = async <T>(path: string, init?: RequestInit): Promise<T> => {
    let res: Response;
    try {
      res = await fetchFn(`${baseUrl}${path}`, { ...init, headers: { 'content-type': 'application/json', ...init?.headers } });
    } catch {
      throw new ApiError(0, `No se pudo conectar con la API de MealMate en ${baseUrl}. ¿Está corriendo "npm run dev"?`);
    }
    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    if (!res.ok) throw new ApiError(res.status, body.error?.message ?? `La API respondió ${res.status}.`);
    return body as T;
  };
  return {
    get: (path) => call(path),
    post: (path, body) => call(path, { method: 'POST', body: JSON.stringify(body) }),
  };
}
