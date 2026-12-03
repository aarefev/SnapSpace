import {useState} from "react";
import {useNavigate} from "react-router";

import {api, errorMessage, mutate} from "../api";
import {useAuth} from "../context/AuthContext";
import type {Post} from "../types/post";

type Props = {
    post: Post;
    onChanged: () => Promise<void>;
};

export default function PostCard({post, onChanged}: Props) {
    const {user} = useAuth();
    const navigate = useNavigate();

    const [likedUsers, setLikedUsers] = useState<string[] | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function toggleLike() {
        if (!user) {
            navigate("/login");
            return;
        }

        setBusy(true);
        setError("");

        try {
            await mutate<void>(`/api/posts/${post.id}/likes`, {
                method: post.likedByMe ? "DELETE" : "POST",
            });

            await onChanged();

            if (likedUsers !== null) {
                setLikedUsers(
                    await api<string[]>(`/api/posts/${post.id}/likes`)
                );
            }
        } catch (e: unknown) {
            setError(errorMessage(e));
        } finally {
            setBusy(false);
        }
    }

    async function deletePost() {
        if (!window.confirm("Удалить публикацию?")) return;

        setBusy(true);
        setError("");

        try {
            await mutate<void>(`/api/posts/${post.id}`, {
                method: "DELETE",
            });

            await onChanged();
        } catch (e: unknown) {
            setError(errorMessage(e));
        } finally {
            setBusy(false);
        }
    }

    async function showLikes() {
        if (likedUsers !== null) {
            setLikedUsers(null);
            return;
        }

        setError("");

        try {
            setLikedUsers(
                await api<string[]>(`/api/posts/${post.id}/likes`)
            );
        } catch (e: unknown) {
            setError(errorMessage(e));
        }
    }

    return (
        <div className="rounded-xl bg-white shadow-lg">

            <div className="flex items-center justify-between px-5 py-4">
                <span className="font-semibold">
                    @{post.author}
                </span>

                <time className="text-xs text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString("ru-RU")}
                </time>
            </div>

            <img
                src={post.imageUrl}
                alt={`Фотография пользователя ${post.author}`}
                loading="lazy"
                className="max-h-[580px] w-full bg-gray-100 object-contain"
            />

            <div className="space-y-3 px-5 py-4">

                <div className="flex items-center gap-4">
                    <button
                        type="button"
                        onClick={toggleLike}
                        disabled={busy}
                        className={`text-3xl leading-none disabled:opacity-50 ${
                            post.likedByMe
                                ? "text-purple-600"
                                : "text-gray-500"
                        }`}
                    >
                        {post.likedByMe ? "❤" : "♡"}
                    </button>

                    <button
                        type="button"
                        onClick={showLikes}
                        className="text-sm font-medium hover:text-purple-600"
                    >
                        {post.likesCount} отметок «Нравится»
                    </button>
                </div>

                {likedUsers !== null && (
                    <div className="rounded-lg bg-purple-50 p-3 text-sm">
                        <p className="mb-1 font-semibold">
                            Поставили лайк:
                        </p>

                        {likedUsers.length > 0 ? (
                            likedUsers.map((name) => (
                                <p key={name}>@{name}</p>
                            ))
                        ) : (
                            <p className="text-gray-500">Пока никого</p>
                        )}
                    </div>
                )}

                {post.caption && (
                    <p className="text-sm leading-relaxed">
                        <span className="font-semibold">
                            {post.author}
                        </span>
                        {" "}{post.caption}
                    </p>
                )}
                <div className="flex justify-between">
                    <div className="flex flex-wrap gap-2 text-sm text-purple-600">
                        {post.hashtags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                        ))}
                    </div>

                    {user === post.author && (
                        <button
                            onClick={deletePost}
                            disabled={busy}
                            className="text-sm text-red-600 hover:text-red-700"
                        >
                            Удалить
                        </button>
                    )}
                </div>

                {error && (
                    <p className="text-sm text-red-600">
                        {error}
                    </p>
                )}

            </div>
        </div>
    );
}
