import {
    createContext, useContext,
    useEffect, useState,
} from "react";

import type {ReactNode} from "react";

import {getCurrentUser, mutate} from "../api";

type Registration = {
    username: string;
    email: string;
    password: string;
};

type AuthState = {
    user: string | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (data: Registration) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({children}: { children: ReactNode }) {

    const [user, setUser] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        getCurrentUser()
            .then((username) => {
                if (active) setUser(username);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    async function login(username: string, password: string) {

        await mutate<void>("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({username, password}),
        });

        const current = await getCurrentUser();

        if (!current) {
            throw new Error("Вход выполнен, но сессия не сохранилась");
        }

        setUser(current);
    }

    async function register(data: Registration) {

        await mutate<void>("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        await login(data.username, data.password);
    }

    async function logout() {

        await mutate<void>("/api/auth/logout", {
            method: "POST",
        });

        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{user, loading, login, register, logout}}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthState {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth должен использоваться внутри AuthProvider");
    }

    return context;
}
