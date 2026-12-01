import {useState} from "react";
import {Link, useNavigate} from "react-router";

import {errorMessage} from "../api";
import {useAuth} from "../context/AuthContext";

export default function Header() {
    const {user, loading, logout} = useAuth();
    const navigate = useNavigate();

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleLogout() {
        setBusy(true);
        setError("");

        try {
            await logout();
            navigate("/");
        } catch (e: unknown) {
            setError(errorMessage(e));
        } finally {
            setBusy(false);
        }
    }

    return (
        <header className="border-b border-gray-300 bg-white">
            <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5">

                <Link
                    to="/"
                    className="text-2xl font-bold text-purple-600"
                >
                    SnapSpace
                </Link>

                <nav className="flex items-center gap-4 text-sm font-medium">
                    {!loading && (
                        user ? (
                            <>
                                <Link
                                    to="/create"
                                    className="rounded-lg bg-purple-600 px-4 py-2.5 transition-colors duration-300
                                    font-semibold text-white hover:bg-purple-700"
                                >
                                    + Публикация
                                </Link>

                                <span className="text-gray-500 font-semibold">
                                    @{user}
                                </span>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={busy}
                                    className="text-gray-600 hover:text-purple-600 disabled:opacity-50 font-medium"
                                >
                                    Выйти
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-purple-600 hover:text-purple-700 font-semibold"
                                >
                                    Войти
                                </Link>

                                <Link
                                    to="/register"
                                    className="rounded-lg border border-purple-600 px-4 py-2.5 text-purple-600
                                     transition-colors duration-300 hover:bg-purple-100 font-semibold"
                                >
                                    Регистрация
                                </Link>
                            </>
                        )
                    )}
                </nav>
            </div>

            {error && (
                <p className="mx-auto max-w-6xl text-sm text-red-600">
                    {error}
                </p>
            )}
        </header>
    );
}
