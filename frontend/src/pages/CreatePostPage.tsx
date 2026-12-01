import { type SubmitEvent, useState } from "react";
import { useNavigate } from "react-router";

import { errorMessage, mutate } from "../api";

const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 outline-none " +
    "focus:border-purple-600 focus:ring-1 focus:ring-purple-600";

export default function CreatePostPage() {
    const navigate = useNavigate();

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const data = new FormData(form);
        const image = data.get("image");

        if (
            !(image instanceof File) ||
            image.size === 0 ||
            image.size > 5 * 1024 * 1024
        ) {
            setError("Выбери фотографию размером до 5 МБ");
            return;
        }

        if (
            !["image/jpeg", "image/png", "image/webp"].includes(image.type)
        ) {
            setError("Поддерживаются только JPEG, PNG и WebP");
            return;
        }

        setBusy(true);
        setError("");

        try {
            await mutate<void>("/api/posts", {
                method: "POST",
                body: data,
            });

            navigate("/");
        } catch (e: unknown) {
            setError(errorMessage(e));
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="mx-auto max-w-2xl px-4 py-10">

            <section className="rounded-xl bg-white p-8 shadow-lg">

                <h1 className="mb-6 text-2xl font-semibold">
                    Новая публикация
                </h1>

                <form onSubmit={submit} className="space-y-5">

                    <label className="block text-sm">
                        Фотография
                        <input
                            required
                            type="file"
                            name="image"
                            accept="image/jpeg,image/png,image/webp"
                            className="mt-2 block w-full rounded-lg border border-gray-300 p-3 text-sm file:mr-3
                            file:rounded-md file:border-0 file:bg-purple-100 file:px-3 file:py-2 file:text-purple-600"
                        />
                    </label>

                    <label className="block text-sm">
                        Описание
                        <textarea
                            name="caption"
                            rows={3}
                            maxLength={1000}
                            placeholder="Расскажите о фотографии..."
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm">
                        Хэштеги
                        <input
                            name="hashtags"
                            placeholder="природа, лето, отдых..."
                            className={inputClass}
                        />
                        <span className="mt-1 block text-xs text-gray-500">
                            Через запятую, не более 10
                        </span>
                    </label>

                    {error && (
                        <p className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        disabled={busy}
                        className="rounded-lg bg-purple-600 px-6 py-3 font-semibold transition-colors duration-300
                        text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                        {busy ? "Публикация..." : "Опубликовать"}
                    </button>

                </form>
            </section>

        </main>
    );
}
