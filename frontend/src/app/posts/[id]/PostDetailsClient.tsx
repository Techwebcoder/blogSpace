"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Post } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";

export default function PostDetailsClient({
  postId,
}: {
  postId: string;
}) {
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const user = getStoredUser();

  useEffect(() => {
    async function loadPost() {
      try {
        setError("");

        const data = await api.getPost(Number(postId));
        setPost(data);
      } catch (err) {
        const apiError = err as {
          status?: number;
          message?: string;
        };

        setError(
          apiError.status === 404
            ? "This story could not be found."
            : apiError.message || "Unable to load this story."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [postId]);

  const isOwner =
    !!user &&
    !!post &&
    Number(user.id) === Number(post.authorId);

  async function handleDelete() {
    if (!post) return;

    setDeleting(true);

    try {
      await api.deletePost(post.id);
      router.replace("/");
    } catch (err) {
      const apiError = err as {
        message?: string;
      };

      setError(
        apiError.message ||
          "Unable to delete this story. Please try again."
      );

      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  if (!post || error) {
    return (
      <main className="app-shell min-h-screen">
        <Header />

        <div className="page-container flex min-h-[75vh] items-center justify-center py-10">
          <div className="soft-card w-full max-w-xl rounded-[28px] p-8 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 font-black text-red-500">
              !
            </div>

            <p className="mt-5 text-[9px] font-black uppercase tracking-[0.2em] text-red-400">
              Story unavailable
            </p>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950">
              We couldn't find this story
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              {error ||
                "The story may have been removed or the address may be incorrect."}
            </p>

            <Link
              href="/"
              className="primary-button mt-7"
            >
              Back to BlogSpace
              <span>→</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const readingTime = estimateReadingTime(post.content);

  return (
    <main className="app-shell min-h-screen">
      <Header />

      {deleteOpen && (
        <DeleteModal
          title={post.title}
          deleting={deleting}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={handleDelete}
        />
      )}

      {/* HEADER AREA */}
      <section className="relative overflow-hidden">
        <div className="absolute left-[-160px] top-[-180px] h-[400px] w-[400px] rounded-full bg-indigo-300/20 blur-3xl" />
        <div className="absolute right-[-160px] top-[50px] h-[350px] w-[350px] rounded-full bg-violet-300/20 blur-3xl" />

        <div className="page-container relative pb-8 pt-7 sm:pb-10 sm:pt-10 lg:pb-12">
          <div className="mb-7 flex items-center gap-2 text-[10px] font-bold text-slate-400">
            <Link
              href="/"
              className="transition hover:text-indigo-600"
            >
              Home
            </Link>

            <span>›</span>

            <span className="text-indigo-500">
              {post.category || "Technology"}
            </span>

            <span>›</span>

            <span>Story</span>
          </div>

          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-100 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-indigo-600">
                {post.category || "Technology"}
              </span>

              <span className="text-slate-300">•</span>

              <span className="text-[10px] font-bold text-slate-500">
                {readingTime} min read
              </span>

              <span className="text-slate-300">•</span>

              <span className="text-[10px] font-bold text-slate-500">
                {formatDate(post.createdAt)}
              </span>
            </div>

            <h1
              className="
                mt-5 max-w-4xl
                text-[38px] font-black leading-[1.02]
                tracking-[-0.045em] text-slate-950
                sm:text-5xl
                lg:text-[62px]
              "
            >
              {post.title}
            </h1>

            <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex h-11 w-11 items-center justify-center rounded-full
                    bg-gradient-to-br from-indigo-500 to-violet-600
                    text-sm font-black text-white
                  "
                >
                  {post.authorName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-xs font-black text-slate-950">
                    {post.authorName}
                  </p>

                  <p className="mt-1 text-[10px] font-semibold text-slate-400">
                    Published {formatLongDate(post.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="secondary-button"
                >
                  <ShareIcon />
                  {copied ? "Copied" : "Share"}
                </button>

                {isOwner && (
                  <>
                    <Link
                      href={`/posts/${post.id}/edit`}
                      className="primary-button"
                    >
                      <EditIcon />
                      Edit story
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteOpen(true)}
                      className="
                        flex h-11 w-11 items-center justify-center
                        rounded-[13px] border border-transparent
                        text-slate-400 transition
                        hover:border-red-100 hover:bg-red-50
                        hover:text-red-500
                      "
                      aria-label="Delete story"
                    >
                      <TrashIcon />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT AREA */}
      <section className="page-container pb-16 sm:pb-24">
        <div className="mx-auto max-w-6xl">
          {/* SMALL COVER */}
          <div className="relative overflow-hidden rounded-[26px] border border-white/80 bg-slate-900 shadow-[0_25px_80px_rgba(30,41,59,0.12)]">
            <div
              className="
                h-[190px] bg-cover bg-center
                sm:h-[250px]
                lg:h-[300px]
              "
              style={{
                backgroundImage: `url("${getPostImage(
                  post.id,
                  post.category
                )}")`,
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" />

            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between sm:bottom-5 sm:left-6 sm:right-6">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/50">
                  BlogSpace
                </p>

                <p className="mt-1 text-xs font-bold text-white/80">
                  Ideas worth sharing.
                </p>
              </div>

              <span className="hidden rounded-full bg-white/10 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.15em] text-white/70 backdrop-blur-md sm:block">
                {post.category || "Technology"}
              </span>
            </div>
          </div>

          {/* ARTICLE GRID */}
          <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_250px]">
            {/* ARTICLE */}
            <article className="soft-card rounded-[28px] p-6 sm:p-9 lg:p-12">
              <div className="mb-8 flex items-center gap-3">
                <div className="h-8 w-1 rounded-full bg-indigo-500" />

                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                  The story
                </span>
              </div>

              <p className="mb-8 text-lg font-medium leading-8 text-slate-500 sm:text-xl">
                {createExcerpt(post.content)}
              </p>

              <div className="whitespace-pre-wrap break-words text-[16px] font-medium leading-[1.95] text-slate-700 sm:text-[17px]">
                {post.content}
              </div>

              <div className="mt-14 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />

                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs text-indigo-600">
                  ✦
                </div>

                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <p className="mt-4 text-center text-[8px] font-black uppercase tracking-[0.3em] text-slate-300">
                End of story
              </p>

              {/* AUTHOR */}
              <div className="mt-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-sm font-black text-white">
                      {post.authorName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.15em] text-indigo-400">
                        Written by
                      </p>

                      <p className="mt-1 text-xs font-black text-slate-950">
                        {post.authorName}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/"
                    className="
                      inline-flex items-center justify-center rounded-xl
                      border border-indigo-100 bg-white/70 px-4 py-2.5
                      text-[9px] font-black text-indigo-600
                      transition hover:bg-white
                    "
                  >
                    Explore stories
                  </Link>
                </div>
              </div>
            </article>

            {/* DETAILS */}
            <aside>
              <div className="space-y-4 lg:sticky lg:top-24">
                <div className="soft-card rounded-[24px] p-5">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400">
                    Story details
                  </p>

                  <div className="mt-5 space-y-5">
                    <Detail
                      label="Category"
                      value={post.category || "Technology"}
                    />

                    <Detail
                      label="Published"
                      value={formatDate(post.createdAt)}
                    />

                    <Detail
                      label="Reading time"
                      value={`${readingTime} min`}
                    />

                    <Detail
                      label="Last updated"
                      value={formatDate(post.updatedAt)}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className="
                    flex w-full items-center justify-between
                    rounded-[20px] border border-slate-200
                    bg-white/80 px-5 py-4
                    text-[10px] font-black text-slate-500
                    transition hover:border-indigo-200
                    hover:bg-indigo-50 hover:text-indigo-600
                  "
                >
                  <span>
                    {copied ? "Link copied!" : "Share story"}
                  </span>

                  <ShareIcon />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/70 bg-white/60">
        <div className="page-container flex flex-col gap-3 py-7 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-[10px] font-black text-white">
              B
            </div>

            <span className="text-xs font-black text-slate-900">
              BlogSpace
            </span>
          </Link>

          <p className="text-[9px] font-semibold text-slate-400">
            Ideas worth sharing.
          </p>
        </div>
      </footer>
    </main>
  );
}

function Header() {
  const user = getStoredUser();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="page-container flex h-[64px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div
            className="
              flex h-9 w-9 items-center justify-center rounded-xl
              bg-gradient-to-br from-indigo-500 to-violet-700
              text-xs font-black text-white
              shadow-[0_7px_22px_rgba(79,70,229,0.2)]
            "
          >
            B
          </div>

          <div>
            <p className="text-xs font-black text-slate-950">
              BlogSpace
            </p>

            <p className="hidden text-[8px] font-bold uppercase tracking-[0.16em] text-slate-400 sm:block">
              Ideas worth sharing
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5">
          <Link
            href="/"
            className="
              hidden rounded-xl px-3 py-2 text-[10px] font-black
              text-slate-400 transition hover:bg-slate-100
              hover:text-slate-800 sm:block
            "
          >
            Explore
          </Link>

          {user ? (
            <>
              <div className="hidden h-6 w-px bg-slate-200 sm:block" />

              <div
                title={user.name}
                className="
                  hidden h-8 w-8 items-center justify-center
                  rounded-full bg-indigo-50 text-[10px] font-black
                  text-indigo-600 sm:flex
                "
              >
                {user.name.charAt(0).toUpperCase()}
              </div>

              <Link
                href="/create"
                className="
                  rounded-xl bg-slate-950 px-3.5 py-2.5
                  text-[9px] font-black text-white
                  transition hover:bg-indigo-600
                  sm:px-4
                "
              >
                + Write
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="
                rounded-xl bg-slate-950 px-4 py-2.5
                text-[9px] font-black text-white
                transition hover:bg-indigo-600
              "
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function DeleteModal({
  title,
  deleting,
  onCancel,
  onConfirm,
}: {
  title: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-md">
      <div className="w-full max-w-[420px] overflow-hidden rounded-[28px] border border-white/20 bg-white shadow-[0_35px_120px_rgba(15,23,42,0.28)]">
        <div className="p-6 sm:p-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <TrashIcon />
          </div>

          <p className="mt-5 text-[8px] font-black uppercase tracking-[0.2em] text-red-500">
            Permanent action
          </p>

          <h2 className="mt-2 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
            Delete this story?
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            This story will be permanently removed from BlogSpace.
            This action cannot be undone.
          </p>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <p className="line-clamp-2 text-xs font-black leading-5 text-slate-700">
              {title}
            </p>
          </div>
        </div>

        <div className="flex gap-3 border-t border-slate-100 bg-slate-50/80 p-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="
              flex-1 rounded-xl border border-slate-200 bg-white
              px-4 py-3 text-[10px] font-black text-slate-600
              transition hover:bg-slate-50
              disabled:opacity-50
            "
          >
            Keep story
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="
              flex-1 rounded-xl bg-red-600 px-4 py-3
              text-[10px] font-black text-white
              transition hover:bg-red-700
              disabled:opacity-50
            "
          >
            {deleting ? "Deleting..." : "Delete story"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[8px] font-black uppercase tracking-[0.15em] text-slate-300">
        {label}
      </p>

      <p className="mt-1.5 text-[10px] font-black text-slate-700">
        {value}
      </p>
    </div>
  );
}

function EditIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v5" />
      <path d="M14 11v5" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
      <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
    </svg>
  );
}

function formatDate(dateString: string) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatLongDate(dateString: string) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function estimateReadingTime(content: string) {
  const words = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  return Math.max(1, Math.ceil(words / 200));
}

function createExcerpt(content: string) {
  const clean = content.replace(/\s+/g, " ").trim();

  if (clean.length <= 180) {
    return clean;
  }

  return `${clean.slice(0, 180).trim()}…`;
}

function getPostImage(id: number, category?: string) {
  const images = [
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=85",
    "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=85",
  ];

  const categories = [
    "Technology",
    "Design",
    "Development",
    "Productivity",
    "Lifestyle",
    "Creativity",
  ];

  const categoryIndex = categories.indexOf(category || "");

  return images[
    categoryIndex >= 0
      ? categoryIndex % images.length
      : id % images.length
  ];
}

function LoadingState() {
  return (
    <main className="app-shell min-h-screen">
      <Header />

      <div className="page-container py-10">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="h-3 w-28 rounded-full bg-slate-200" />

          <div className="mt-6 h-11 w-4/5 rounded-xl bg-slate-200" />

          <div className="mt-3 h-11 w-3/5 rounded-xl bg-slate-200" />

          <div className="mt-7 h-12 w-72 rounded-xl bg-slate-200" />

          <div className="mt-8 h-[250px] rounded-[26px] bg-slate-200" />

          <div className="mt-7 rounded-[28px] bg-slate-200 p-8">
            <div className="space-y-4">
              <div className="h-4 rounded-full bg-slate-300" />
              <div className="h-4 rounded-full bg-slate-300" />
              <div className="h-4 w-4/5 rounded-full bg-slate-300" />
              <div className="h-4 rounded-full bg-slate-300" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}