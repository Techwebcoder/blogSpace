"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Post } from "@/lib/api";
import { clearAuth, getStoredUser } from "@/lib/auth";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=2200&q=90",
  "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=2200&q=90",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=2200&q=90",
  "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=2200&q=90",
];

const CATEGORIES = [
  "All",
  "Technology",
  "Design",
  "Development",
  "Productivity",
  "Lifestyle",
  "Creativity",
];

export default function HomePage() {
  const router = useRouter();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState<ReturnType<typeof getStoredUser>>(null);
  const [authLoaded, setAuthLoaded] = useState(false);

  const [activeHero, setActiveHero] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");

  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
    setAuthLoaded(true);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveHero((current) => (current + 1) % HERO_IMAGES.length);
    }, 7000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    async function loadPosts() {
      try {
        setError("");

        const data = await api.getPosts();

        setPosts(data);
      } catch (error) {
        console.error("Failed to load posts:", error);

        setError(
          "Unable to load posts. Please make sure the backend is running."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPosts();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      clearAuth();
      setUser(null);

      try {
        await api.logout();
      } catch {
        // Local authentication has already been cleared.
      }

      router.replace("/");
    } finally {
      setLoggingOut(false);
    }
  }

  const filteredPosts =
    activeCategory === "All"
      ? posts
      : posts.filter((post) => post.category === activeCategory);

  const featuredPost = filteredPosts[0] ?? posts[0] ?? null;

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-950">

      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative min-h-[720px] overflow-hidden bg-slate-950">

        {/* Background images */}
        <div className="absolute inset-0">
          {HERO_IMAGES.map((image, index) => (
            <div
              key={image}
              className={`
                absolute inset-0
                bg-cover bg-center
                transition-all duration-[2200ms] ease-out
                ${
                  activeHero === index
                    ? "scale-[1.04] opacity-100"
                    : "scale-100 opacity-0"
                }
              `}
              style={{
                backgroundImage: `url("${image}")`,
              }}
            />
          ))}
        </div>

        {/* Overlays */}
        <div className="absolute inset-0 bg-slate-950/45" />

        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/25 to-slate-950/90" />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/20 to-transparent" />

        {/* =====================================================
            NAVBAR
        ===================================================== */}
        <div className="relative z-30 mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
          <nav
            className="
              mx-auto
              flex
              h-[66px]
              max-w-6xl
              items-center
              justify-between
              rounded-[20px]
              border
              border-white/80
              bg-white
              px-3
              shadow-[0_18px_60px_rgba(15,23,42,0.20)]
              sm:px-4
            "
          >

            {/* Logo */}
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2.5 rounded-xl px-2 py-1.5"
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-br
                  from-indigo-500
                  via-indigo-600
                  to-violet-700
                  text-lg
                  font-black
                  text-white
                  shadow-[0_8px_25px_rgba(79,70,229,0.30)]
                  transition
                  duration-300
                  group-hover:scale-105
                "
              >
                B
              </div>

              <div className="hidden sm:block">
                <p className="text-[15px] font-black tracking-[-0.02em] text-slate-950">
                  BlogSpace
                </p>

                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Ideas worth sharing
                </p>
              </div>
            </Link>

            {/* Main navigation */}
            <div className="hidden items-center md:flex">
              <Link
                href="/"
                className="
                  relative
                  mx-1
                  rounded-xl
                  px-4
                  py-2.5
                  text-[13px]
                  font-black
                  text-slate-950
                  transition
                  hover:bg-slate-100
                "
              >
                Home

                <span
                  className="
                    absolute
                    bottom-1.5
                    left-1/2
                    h-1
                    w-1
                    -translate-x-1/2
                    rounded-full
                    bg-indigo-600
                  "
                />
              </Link>

              <a
                href="#latest"
                className="
                  mx-1
                  rounded-xl
                  px-4
                  py-2.5
                  text-[13px]
                  font-semibold
                  text-slate-500
                  transition
                  hover:bg-slate-100
                  hover:text-slate-950
                "
              >
                Explore
              </a>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">

              {authLoaded && user ? (
                <>
                  {/* Avatar only — NO welcome text */}
                  <div
                    title={user.name}
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-indigo-100
                      bg-indigo-50
                      text-xs
                      font-black
                      text-indigo-700
                    "
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Write */}
                  <Link
                    href="/create"
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-xl
                      bg-slate-950
                      px-4
                      py-2.5
                      text-[12px]
                      font-black
                      text-white
                      shadow-[0_8px_24px_rgba(15,23,42,0.15)]
                      transition
                      hover:-translate-y-0.5
                      hover:bg-indigo-600
                    "
                  >
                    <span className="text-sm">+</span>
                    Write
                  </Link>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="
                      rounded-xl
                      px-3
                      py-2.5
                      text-[11px]
                      font-bold
                      text-slate-400
                      transition
                      hover:bg-red-50
                      hover:text-red-600
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {loggingOut ? "..." : "Logout"}
                  </button>
                </>
              ) : authLoaded ? (
                <>
                  <Link
                    href="/login"
                    className="
                      rounded-xl
                      px-4
                      py-2.5
                      text-[12px]
                      font-bold
                      text-slate-500
                      transition
                      hover:bg-slate-100
                      hover:text-slate-950
                    "
                  >
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    className="
                      rounded-xl
                      bg-slate-950
                      px-4
                      py-2.5
                      text-[12px]
                      font-black
                      text-white
                      shadow-[0_8px_24px_rgba(15,23,42,0.15)]
                      transition
                      hover:-translate-y-0.5
                      hover:bg-indigo-600
                    "
                  >
                    Get started
                  </Link>
                </>
              ) : null}
            </div>
          </nav>
        </div>

        {/* =====================================================
            HERO CONTENT
        ===================================================== */}
        <div
          className="
            relative
            z-10
            mx-auto
            flex
            min-h-[640px]
            max-w-7xl
            items-center
            px-5
            pb-20
            pt-20
            sm:px-8
            lg:px-10
          "
        >
          <div className="grid w-full gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">

            {/* Hero left */}
            <div className="max-w-3xl">

              <div
                className="
                  mb-6
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/20
                  bg-white/10
                  px-4
                  py-2
                  backdrop-blur-md
                "
              >
                <span
                  className="
                    h-2
                    w-2
                    rounded-full
                    bg-indigo-400
                    shadow-[0_0_12px_rgba(129,140,248,0.9)]
                  "
                />

                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/80">
                  Ideas worth sharing
                </span>
              </div>

              <h1
                className="
                  max-w-4xl
                  text-5xl
                  font-black
                  leading-[0.98]
                  tracking-[-0.04em]
                  text-white
                  sm:text-6xl
                  lg:text-7xl
                "
              >
                Stories that
                <span className="block text-indigo-300">
                  move ideas forward.
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">
                Discover thoughtful stories, practical knowledge, creative
                perspectives, and ideas from people who have something worth
                saying.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#latest"
                  className="
                    inline-flex
                    items-center
                    justify-center
                    rounded-2xl
                    bg-white
                    px-6
                    py-3.5
                    text-sm
                    font-black
                    text-slate-950
                    shadow-[0_10px_40px_rgba(0,0,0,0.25)]
                    transition
                    hover:-translate-y-0.5
                    hover:bg-indigo-50
                  "
                >
                  Explore stories
                  <span className="ml-2">→</span>
                </a>

                {user ? (
                  <Link
                    href="/create"
                    className="
                      inline-flex
                      items-center
                      justify-center
                      rounded-2xl
                      border
                      border-white/20
                      bg-white/10
                      px-6
                      py-3.5
                      text-sm
                      font-black
                      text-white
                      backdrop-blur-md
                      transition
                      hover:bg-white/20
                    "
                  >
                    Write a story
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className="
                      inline-flex
                      items-center
                      justify-center
                      rounded-2xl
                      border
                      border-white/20
                      bg-white/10
                      px-6
                      py-3.5
                      text-sm
                      font-black
                      text-white
                      backdrop-blur-md
                      transition
                      hover:bg-white/20
                    "
                  >
                    Join BlogSpace
                  </Link>
                )}
              </div>

              {/* Hero indicators */}
              <div className="mt-10 flex items-center gap-2">
                {HERO_IMAGES.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Show hero image ${index + 1}`}
                    onClick={() => setActiveHero(index)}
                    className={`
                      h-1.5 rounded-full transition-all duration-500
                      ${
                        activeHero === index
                          ? "w-10 bg-white"
                          : "w-4 bg-white/30 hover:bg-white/60"
                      }
                    `}
                  />
                ))}
              </div>
            </div>

            {/* Featured card */}
            <div className="hidden lg:block">
              {featuredPost ? (
                <Link
                  href={`/posts/${featuredPost.id}`}
                  className="
                    group
                    relative
                    ml-auto
                    block
                    max-w-[430px]
                    overflow-hidden
                    rounded-[32px]
                    border
                    border-white/20
                    bg-white/10
                    p-2
                    shadow-[0_30px_100px_rgba(0,0,0,0.35)]
                    backdrop-blur-xl
                    transition
                    duration-500
                    hover:-translate-y-2
                  "
                >
                  <div className="overflow-hidden rounded-[25px]">
                    <div
                      className="
                        h-[300px]
                        bg-cover
                        bg-center
                        transition
                        duration-700
                        group-hover:scale-105
                      "
                      style={{
                        backgroundImage: `url("${HERO_IMAGES[activeHero]}")`,
                      }}
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-indigo-500/20 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-indigo-200">
                        {featuredPost.category || "Technology"}
                      </span>

                      <span className="text-[10px] font-semibold text-white/50">
                        Featured story
                      </span>
                    </div>

                    <h2 className="mt-4 line-clamp-2 text-xl font-black leading-tight text-white">
                      {featuredPost.title}
                    </h2>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-white/60">
                      {featuredPost.content}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-xs font-bold text-white/70">
                        By {featuredPost.authorName}
                      </span>

                      <span className="text-xs font-black text-indigo-300 transition group-hover:translate-x-1">
                        Read story →
                      </span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="ml-auto max-w-[430px] rounded-[32px] border border-white/15 bg-white/10 p-8 backdrop-blur-xl">
                  <div className="h-4 w-24 animate-pulse rounded-full bg-white/10" />
                  <div className="mt-5 h-8 w-full animate-pulse rounded-lg bg-white/10" />
                  <div className="mt-3 h-8 w-4/5 animate-pulse rounded-lg bg-white/10" />
                  <div className="mt-8 h-4 w-full animate-pulse rounded-full bg-white/10" />
                  <div className="mt-2 h-4 w-3/4 animate-pulse rounded-full bg-white/10" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          TOPICS / CATEGORY NAVIGATION
      ========================================================= */}
      <section className="relative z-20 -mt-1 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="flex flex-col gap-5 py-7 lg:flex-row lg:items-center lg:justify-between">

            {/* Heading */}
            <div className="shrink-0">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />

                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Explore
                </p>
              </div>

              <h2 className="mt-1 text-lg font-black tracking-tight text-slate-950">
                Browse topics
              </h2>
            </div>

            {/* Category selector */}
            <div className="relative min-w-0 flex-1 lg:max-w-4xl">

              {/* Fade on right for horizontal scrolling */}
              <div
                className="
                  pointer-events-none
                  absolute
                  right-0
                  top-0
                  z-10
                  h-full
                  w-12
                  bg-gradient-to-l
                  from-white
                  to-transparent
                  lg:hidden
                "
              />

              <div
                className="
                  flex
                  gap-2
                  overflow-x-auto
                  pb-1
                  [scrollbar-width:none]
                  [&::-webkit-scrollbar]:hidden
                "
              >
                {CATEGORIES.map((category) => {
                  const active = activeCategory === category;

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`
                        group
                        relative
                        shrink-0
                        rounded-full
                        border
                        px-5
                        py-2.5
                        text-xs
                        font-bold
                        transition-all
                        duration-300
                        ${
                          active
                            ? `
                              border-slate-950
                              bg-slate-950
                              text-white
                              shadow-[0_7px_20px_rgba(15,23,42,0.15)]
                            `
                            : `
                              border-slate-200
                              bg-white
                              text-slate-500
                              hover:-translate-y-0.5
                              hover:border-indigo-200
                              hover:bg-indigo-50
                              hover:text-indigo-600
                            `
                        }
                      `}
                    >
                      {category}

                      {active && (
                        <span
                          className="
                            absolute
                            -bottom-1
                            left-1/2
                            h-1
                            w-1
                            -translate-x-1/2
                            rounded-full
                            bg-indigo-500
                          "
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LATEST POSTS
      ========================================================= */}
      <section
        id="latest"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20"
      >
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">
              Fresh from the community
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Latest stories
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
              Explore the newest ideas, experiences, and perspectives
              published by BlogSpace writers.
            </p>
          </div>

          <span className="text-xs font-bold text-slate-400">
            {activeCategory === "All"
              ? `${posts.length} ${
                  posts.length === 1 ? "story" : "stories"
                }`
              : `${filteredPosts.length} ${
                  filteredPosts.length === 1 ? "story" : "stories"
                } in ${activeCategory}`}
          </span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-[28px] border border-slate-200 bg-white"
              >
                <div className="h-52 animate-pulse bg-slate-100" />

                <div className="p-6">
                  <div className="h-3 w-20 animate-pulse rounded-full bg-slate-100" />

                  <div className="mt-5 h-6 w-full animate-pulse rounded-lg bg-slate-100" />

                  <div className="mt-2 h-6 w-4/5 animate-pulse rounded-lg bg-slate-100" />

                  <div className="mt-5 h-4 w-full animate-pulse rounded-full bg-slate-100" />

                  <div className="mt-2 h-4 w-3/4 animate-pulse rounded-full bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error */
          <div className="rounded-[28px] border border-red-200 bg-red-50 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-sm font-black text-red-600">
              !
            </div>

            <h3 className="mt-4 text-lg font-black text-red-900">
              Unable to load stories
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white transition hover:bg-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : filteredPosts.length === 0 ? (
          /* Empty */
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-xl">
              ✦
            </div>

            <h3 className="mt-5 text-lg font-black text-slate-950">
              No stories here yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Be the first person to share something in the{" "}
              {activeCategory} category.
            </p>

            {user ? (
              <Link
                href="/create"
                className="mt-6 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white transition hover:bg-indigo-600"
              >
                Write the first story
              </Link>
            ) : (
              <Link
                href="/register"
                className="mt-6 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white transition hover:bg-indigo-600"
              >
                Join BlogSpace
              </Link>
            )}
          </div>
        ) : (
          /* Posts */
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post, index) => (
              <Link
                key={post.id}
                href={`/posts/${post.id}`}
                className="
                  group
                  overflow-hidden
                  rounded-[28px]
                  border
                  border-slate-200/80
                  bg-white
                  shadow-[0_12px_50px_rgba(15,23,42,0.04)]
                  transition
                  duration-500
                  hover:-translate-y-1.5
                  hover:border-slate-300
                  hover:shadow-[0_25px_70px_rgba(15,23,42,0.10)]
                "
              >
                {/* Card image */}
                <div className="relative h-52 overflow-hidden">
                  <div
                    className="
                      absolute
                      inset-0
                      bg-cover
                      bg-center
                      transition
                      duration-700
                      group-hover:scale-105
                    "
                    style={{
                      backgroundImage: `url("${
                        HERO_IMAGES[index % HERO_IMAGES.length]
                      }")`,
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />

                  <div className="absolute left-5 top-5">
                    <span className="rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-slate-800 backdrop-blur-md">
                      {post.category || "Technology"}
                    </span>
                  </div>

                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold text-white/80">
                      By {post.authorName}
                    </span>

                    <span className="text-[10px] font-bold text-white/70">
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Card body */}
                <div className="p-6">
                  <h3 className="line-clamp-2 text-xl font-black leading-tight tracking-tight text-slate-950 transition group-hover:text-indigo-600">
                    {post.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                    {post.content}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                    <span className="text-xs font-bold text-slate-400">
                      Read story
                    </span>

                    <span className="text-sm font-black text-slate-900 transition group-hover:translate-x-1 group-hover:text-indigo-600">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* =========================================================
          CTA
      ========================================================= */}
      <section className="px-5 pb-16 sm:px-8 lg:px-10 lg:pb-20">
        <div
          className="
            mx-auto
            max-w-7xl
            overflow-hidden
            rounded-[36px]
            bg-slate-950
            px-6
            py-12
            shadow-[0_25px_100px_rgba(15,23,42,0.18)]
            sm:px-10
            sm:py-16
            lg:px-16
          "
        >
          <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">
                Your voice matters
              </p>

              <h2 className="mt-3 max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
                Have an idea worth sharing?
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
                Write your first story and become part of a community built
                around curiosity, creativity, and useful ideas.
              </p>
            </div>

            {user ? (
              <Link
                href="/create"
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-2xl
                  bg-white
                  px-6
                  py-4
                  text-sm
                  font-black
                  text-slate-950
                  transition
                  hover:bg-indigo-50
                "
              >
                Start writing
                <span className="ml-2">→</span>
              </Link>
            ) : (
              <Link
                href="/register"
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-2xl
                  bg-white
                  px-6
                  py-4
                  text-sm
                  font-black
                  text-slate-950
                  transition
                  hover:bg-indigo-50
                "
              >
                Create your account
                <span className="ml-2">→</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          FOOTER
      ========================================================= */}
      <footer className="border-t border-slate-200 bg-white">
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            flex-col
            gap-5
            px-5
            py-8
            sm:px-8
            md:flex-row
            md:items-center
            md:justify-between
            lg:px-10
          "
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-black text-white">
              B
            </div>

            <div>
              <p className="text-xs font-black text-slate-950">
                BlogSpace
              </p>

              <p className="text-[10px] font-semibold text-slate-400">
                Ideas worth sharing
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-400">
            <Link
              href="/"
              className="transition hover:text-slate-900"
            >
              Home
            </Link>

            <a
              href="#latest"
              className="transition hover:text-slate-900"
            >
              Explore
            </a>

            {user ? (
              <Link
                href="/create"
                className="transition hover:text-slate-900"
              >
                Write
              </Link>
            ) : (
              <Link
                href="/login"
                className="transition hover:text-slate-900"
              >
                Log in
              </Link>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-400">
            © 2026 BlogSpace. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

function formatDate(dateString: string) {
  if (!dateString) {
    return "";
  }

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