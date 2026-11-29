"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

const categories = [
  "Technology",
  "Design",
  "Development",
  "Productivity",
  "Lifestyle",
  "Creativity",
];

export default function CreatePostPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Technology");

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const wordCount = useMemo(() => {
    return content.trim()
      ? content.trim().split(/\s+/).length
      : 0;
  }, [content]);

  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    if (title.trim().length > 200) {
      setError("Title must not exceed 200 characters.");
      return;
    }

    if (!content.trim()) {
      setError("Content is required.");
      return;
    }

    setSaving(true);

    try {
      const post = await api.createPost({
        title: title.trim(),
        content: content.trim(),
        category,
      });

      router.push(`/posts/${post.id}`);
    } catch (err) {
      const apiError = err as {
        message?: string;
      };

      setError(
        apiError.message ||
          "Unable to publish your story. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef1f8]">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[66px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-700 text-xs font-black text-white">
              B
            </div>

            <div>
              <p className="text-xs font-black text-slate-950">
                BlogSpace
              </p>

              <p className="hidden text-[8px] font-bold uppercase tracking-[0.16em] text-slate-400 sm:block">
                Writing studio
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="
                rounded-xl px-3 py-2.5 text-[10px] font-black
                text-slate-400 hover:bg-slate-100 hover:text-slate-700
              "
            >
              Cancel
            </Link>

            <button
              type="submit"
              form="create-post-form"
              disabled={saving}
              className="
                rounded-xl bg-slate-950 px-4 py-2.5
                text-[9px] font-black text-white
                transition hover:bg-indigo-600
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              {saving ? "Publishing..." : "Publish story"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8 lg:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          {/* MAIN WRITING AREA */}
          <form
            id="create-post-form"
            onSubmit={handleSubmit}
            className="
              overflow-hidden rounded-[28px] border border-white/80
              bg-white shadow-[0_25px_90px_rgba(30,41,59,0.07)]
            "
          >
            <div className="border-b border-slate-100 px-5 py-5 sm:px-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.15em] text-indigo-600">
                  New story
                </span>

                <span className="text-[9px] font-semibold text-slate-300">
                  •
                </span>

                <span className="text-[9px] font-bold text-slate-400">
                  {wordCount} words · {readingTime} min read
                </span>
              </div>
            </div>

            <div className="px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
              {error && (
                <div className="mb-7 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-600">
                  {error}
                </div>
              )}

              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                placeholder="Give your story a title..."
                className="
                  w-full border-0 bg-transparent p-0
                  text-4xl font-black leading-[1.02]
                  tracking-[-0.045em] text-slate-950
                  placeholder:text-slate-200
                  focus:border-0 focus:bg-transparent focus:shadow-none
                  sm:text-5xl
                "
              />

              <div className="mt-4 flex justify-end">
                <span
                  className={`text-[9px] font-bold ${
                    title.length > 180
                      ? "text-amber-500"
                      : "text-slate-300"
                  }`}
                >
                  {title.length}/200
                </span>
              </div>

              <div className="my-7 h-px bg-slate-100" />

              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Start writing your story..."
                rows={18}
                className="
                  min-h-[420px] w-full resize-none border-0 bg-transparent
                  p-0 text-[16px] font-medium leading-[1.95]
                  text-slate-700 placeholder:text-slate-300
                  focus:border-0 focus:bg-transparent focus:shadow-none
                  sm:text-[17px]
                "
              />
            </div>

            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Ready to publish
                </div>

                <span className="text-[9px] font-bold text-slate-300">
                  {wordCount} words
                </span>
              </div>
            </div>
          </form>

          {/* SIDEBAR */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_20px_60px_rgba(30,41,59,0.06)]">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400">
                Story settings
              </p>

              <div className="mt-5">
                <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.14em] text-slate-500">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value)
                  }
                  className="
                    h-11 w-full rounded-xl border border-slate-200
                    bg-slate-50 px-3 text-xs font-bold text-slate-700
                  "
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <Stat
                  label="Words"
                  value={String(wordCount)}
                />

                <Stat
                  label="Read"
                  value={`${readingTime}m`}
                />
              </div>
            </div>

            <div className="rounded-[24px] border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm text-indigo-600 shadow-sm">
                ✦
              </div>

              <p className="mt-4 text-xs font-black text-slate-900">
                Write something worth remembering.
              </p>

              <p className="mt-2 text-[10px] leading-5 text-slate-500">
                Keep your opening clear, make your ideas useful,
                and give readers a reason to continue.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* MOBILE ACTION */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-xl lg:hidden">
        <button
          type="submit"
          form="create-post-form"
          disabled={saving}
          className="
            flex h-12 w-full items-center justify-center
            rounded-xl bg-slate-950 text-xs font-black text-white
            disabled:opacity-60
          "
        >
          {saving ? "Publishing..." : "Publish story"}
        </button>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-slate-300">
        {label}
      </p>

      <p className="mt-1 text-sm font-black text-slate-800">
        {value}
      </p>
    </div>
  );
}