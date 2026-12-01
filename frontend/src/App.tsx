import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router";

import { useAuth } from "./context/AuthContext";

import Layout from "./components/Layout";
import FeedPage from "./pages/FeedPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CreatePostPage from "./pages/CreatePostPage";

function RequireAuth({ children }: { children: ReactNode }) {

    const { user, loading } = useAuth();

    if (loading) {
        return <p className="p-8 text-center">Загрузка...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>

                <Route path="/" element={<FeedPage />} />

                <Route path="/login" element={<LoginPage />} />

                <Route path="/register" element={<RegisterPage />} />

                <Route
                    path="/create"
                    element={
                        <RequireAuth>
                            <CreatePostPage />
                        </RequireAuth>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />

            </Route>
        </Routes>
    );
}
