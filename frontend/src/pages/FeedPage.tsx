import { useCallback, useEffect, useState } from "react";

import { api, errorMessage } from "../api";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import type { Post } from "../types/post";

export default function FeedPage() {
    const { user, loading: authLoading } = useAuth();

    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refresh = useCallback(async () => {
        setPosts(await api<Post[]>("/api/posts"));
    }, []);

    useEffect(() => {
        if (authLoading) return;

        let active = true;

        api<Post[]>("/api/posts")
            .then((data) => {
                if (active) {
                    setPosts(data);
                    setError("");
                }
            })
            .catch((e: unknown) => {
                if (active) setError(errorMessage(e));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [user, authLoading]);

    return (
        <main className="mx-auto max-w-2xl px-4 py-10">
            <h1 className="mb-6 text-2xl font-semibold">
                Лента публикаций
            </h1>

            {error && (
                <p
                    className="bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </p>
            )}

            {loading || authLoading ? (
                <p className="text-gray-500">
                    Загрузка...
                </p>
            ) : posts.length === 0 ? (
                <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-md">
                    Публикаций пока нет.
                </div>
            ) : (
                <div className="space-y-6">
                    {posts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onChanged={refresh}
                        />
                    ))}
                </div>
            )}
        </main>
    );
}
