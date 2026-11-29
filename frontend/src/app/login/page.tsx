"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.login(
        email.trim(),
        password
      );

      saveAuth(response.token, {
        id: response.id,
        name: response.name,
        email: response.email,
      });

      router.push("/");
    } catch (err) {
      const apiError = err as {
        message?: string;
      };

      setError(
        apiError.message ||
          "Unable to sign in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef1f8]">
      <div className="min-h-screen p-3 sm:p-5 lg:p-7">
        <div className="mx-auto flex min-h-[calc(100vh-24px)] max-w-7xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_30px_100px_rgba(30,41,59,0.1)] sm:min-h-[calc(100vh-40px)] lg:min-h-[calc(100vh-56px)]">
          {/* VISUAL PANEL */}
          <section
            className="
              relative hidden w-[45%] overflow-hidden
              bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-900
              lg:block
            "
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=85')",
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/90 via-indigo-900/75 to-violet-950/90" />

            <div className="absolute left-[-100px] top-[-100px] h-[300px] w-[300px] rounded-full bg-indigo-400/20 blur-3xl" />
            <div className="absolute bottom-[-120px] right-[-100px] h-[320px] w-[320px] rounded-full bg-violet-400/20 blur-3xl" />

            <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-black text-white ring-1 ring-white/15">
                  B
                </div>

                <div>
                  <p className="text-sm font-black text-white">
                    BlogSpace
                  </p>

                  <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/40">
                    Ideas worth sharing
                  </p>
                </div>
              </Link>

              <div className="max-w-md">
                <div className="mb-5 inline-flex rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-indigo-100 backdrop-blur-md">
                  Your creative space
                </div>

                <h1 className="text-4xl font-black leading-[1.03] tracking-[-0.04em] text-white xl:text-5xl">
                  Come back to your ideas.
                </h1>

                <p className="mt-5 max-w-sm text-sm leading-7 text-indigo-100/65">
                  Continue writing, discover thoughtful stories, and
                  share something worth remembering.
                </p>

                <div className="mt-8 flex flex-wrap gap-2">
                  <Feature text="Write freely" />
                  <Feature text="Share ideas" />
                  <Feature text="Build your voice" />
                </div>
              </div>

              <p className="text-[9px] font-semibold text-white/30">
                A quiet place for better ideas.
              </p>
            </div>
          </section>

          {/* FORM */}
          <section className="flex flex-1 items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
            <div className="w-full max-w-md">
              <div className="mb-8 lg:hidden">
                <Link href="/" className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-700 text-sm font-black text-white">
                    B
                  </div>

                  <div>
                    <p className="text-sm font-black text-slate-950">
                      BlogSpace
                    </p>

                    <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      Ideas worth sharing
                    </p>
                  </div>
                </Link>
              </div>

              <div className="mb-8">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500">
                  Welcome back
                </p>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] text-slate-950 sm:text-4xl">
                  Sign in to BlogSpace
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Pick up where you left off and keep your ideas moving.
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-600">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <Field
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@example.com"
                  autoComplete="email"
                />

                <div>
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="
                        h-12 w-full rounded-xl border border-slate-200
                        bg-slate-50 px-4 pr-16 text-sm font-medium
                        text-slate-900 transition
                        placeholder:text-slate-300
                        focus:border-indigo-400 focus:bg-white
                      "
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      className="
                        absolute right-3 top-1/2 -translate-y-1/2
                        rounded-lg px-2 py-1.5 text-[9px] font-black
                        text-slate-400 transition hover:bg-indigo-50
                        hover:text-indigo-600
                      "
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    flex h-12 w-full items-center justify-center
                    rounded-xl bg-slate-950 text-xs font-black text-white
                    transition hover:bg-indigo-600
                    disabled:cursor-not-allowed disabled:opacity-60
                  "
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>

              <div className="my-7 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[8px] font-black uppercase tracking-[0.15em] text-slate-300">
                  New here?
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <Link
                href="/register"
                className="
                  flex h-12 w-full items-center justify-center rounded-xl
                  border border-slate-200 bg-white text-xs font-black
                  text-slate-600 transition hover:border-indigo-200
                  hover:bg-indigo-50 hover:text-indigo-600
                "
              >
                Create your account
              </Link>

              <p className="mt-7 text-center text-[9px] leading-5 text-slate-400">
                By continuing, you agree to use BlogSpace responsibly
                and respectfully.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="
          h-12 w-full rounded-xl border border-slate-200
          bg-slate-50 px-4 text-sm font-medium text-slate-900
          placeholder:text-slate-300 transition
          focus:border-indigo-400 focus:bg-white
        "
      />
    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[8px] font-bold text-white/65">
      {text}
    </span>
  );
}