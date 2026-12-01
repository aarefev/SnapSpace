export type CsrfToken = {
    headerName: string;
    token: string;
};

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(path, {
        ...options,
        credentials: "include",
    });

    if (!response.ok) {
        const messages: Record<number, string> = {
            400: "Проверьте введённые данные",
            401: "Неверный логин или пароль, либо требуется вход",
            403: "Доступ запрещён",
            404: "Запрашиваемые данные не найдены",
            409: "Имя пользователя или email уже занят",
            413: "Фотография слишком большая",
        };
        throw new Error(messages[response.status] ?? `Ошибка HTTP ${response.status}`);
    }

    if (response.status === 204) return undefined as T;
    if (!response.headers.get("content-type")?.includes("application/json")) {
        return undefined as T;
    }
    return (await response.json()) as T;
}

export async function mutate<T>(path: string, options: RequestInit = {}): Promise<T> {
    const csrf = await api<CsrfToken>("/api/auth/csrf");
    const headers = new Headers(options.headers);
    headers.set(csrf.headerName, csrf.token);
    return api<T>(path, {...options, headers});
}

export async function getCurrentUser(): Promise<string | null> {
    const response = await fetch("/api/auth/me", {credentials: "include"});
    if (response.status === 401) return null;
    if (!response.ok) throw new Error(`Ошибка проверки входа: HTTP ${response.status}`);
    const user = (await response.json()) as { username: string };
    return user.username;
}

export function errorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Неизвестная ошибка";
}