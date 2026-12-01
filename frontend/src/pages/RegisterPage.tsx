import { type SubmitEvent, useState } from "react";
import { Link, useNavigate } from "react-router";

import { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white p-3 " +
    "outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600";

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        setError("");
        setBusy(true);

        try {
            await register({
                username: username.trim(),
                email: email.trim(),
                password,
            });

            navigate("/");
        } catch (e: unknown) {
            setError(errorMessage(e));
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="flex min-h-[80vh] items-center justify-center px-4 py-12">
            <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-xl">

                <h1 className="mb-7 text-2xl font-semibold">
                    Регистрация
                </h1>

                <form onSubmit={submit} className="space-y-4">
                    <label className="block text-sm">
                        Имя пользователя
                        <input
                            required
                            minLength={3}
                            maxLength={50}
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm">
                        Email
                        <input
                            required
                            type="email"
                            maxLength={255}
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm">
                        Пароль
                        <input
                            required
                            type="password"
                            minLength={8}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={inputClass}
                        />
                    </label>

                    {error && (
                        <p className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        disabled={busy}
                        className="w-full rounded-lg bg-purple-600 py-3 font-semibold
                         text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                        {busy ? "Регистрация..." : "Зарегистрироваться"}
                    </button>
                </form>

                <p className="mt-5 text-center text-sm text-gray-500">
                    Уже есть аккаунт?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-purple-600"
                    >
                        Войти
                    </Link>
                </p>
            </section>
        </main>
    );
}
