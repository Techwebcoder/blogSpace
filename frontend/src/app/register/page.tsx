"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  }, [password]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please complete all required fields.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.register(
        name.trim(),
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
          "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef1f8]">
      <div className="min-h-screen p-3 sm:p-5 lg:p-7">
        <div className="mx-auto flex min-h-[calc(100vh-24px)] max-w-7xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_30px_100px_rgba(30,41,59,0.1)] sm:min-h-[calc(100vh-40px)] lg:min-h-[calc(100vh-56px)]">
          {/* FORM */}
          <section className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
            <div className="w-full max-w-md">
              <div className="mb-8">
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

              <div className="mb-7">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500">
                  Create your space
                </p>

                <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-slate-950 sm:text-4xl">
                  Start sharing ideas.
                </h1>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Create an account and start building your own collection
                  of stories.
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-600">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Field
                  label="Your name"
                  value={name}
                  onChange={setName}
                  placeholder="Rajakumar"
                  autoComplete="name"
                />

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
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                      className="
                        h-12 w-full rounded-xl border border-slate-200
                        bg-slate-50 px-4 pr-16 text-sm font-medium
                        text-slate-900 placeholder:text-slate-300
                        transition focus:border-indigo-400 focus:bg-white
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
                        text-slate-400 hover:bg-indigo-50
                        hover:text-indigo-600
                      "
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <div className="mt-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((item) => (
                        <div
                          key={item}
                          className={`h-1 flex-1 rounded-full ${
                            strength >= item
                              ? "bg-indigo-500"
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-[9px] font-semibold text-slate-400">
                      {strength === 0 && "Use 8+ characters for a stronger password."}
                      {strength === 1 && "Weak password"}
                      {strength === 2 && "Fair password"}
                      {strength === 3 && "Good password"}
                      {strength === 4 && "Strong password"}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    mt-2 flex h-12 w-full items-center justify-center
                    rounded-xl bg-slate-950 text-xs font-black text-white
                    transition hover:bg-indigo-600
                    disabled:cursor-not-allowed disabled:opacity-60
                  "
                >
                  {loading ? "Creating account..." : "Create account"}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-[10px] font-semibold text-slate-400">
                  Already have an account?
                  <Link
                    href="/login"
                    className="ml-1 font-black text-indigo-600 hover:text-indigo-700"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {/* VISUAL PANEL */}
          <section
            className="
              relative hidden w-[45%] overflow-hidden
              bg-gradient-to-br from-violet-950 via-indigo-900 to-slate-950
              lg:block
            "
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1600&q=85')",
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-br from-violet-950/90 via-indigo-900/80 to-slate-950/95" />

            <div className="absolute right-[-120px] top-[-120px] h-[350px] w-[350px] rounded-full bg-violet-400/20 blur-3xl" />

            <div className="absolute bottom-[-100px] left-[-100px] h-[300px] w-[300px] rounded-full bg-indigo-400/20 blur-3xl" />

            <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
              <div />

              <div className="max-w-md">
                <div className="mb-5 inline-flex rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-violet-100 backdrop-blur-md">
                  A place for creators
                </div>

                <h2 className="text-4xl font-black leading-[1.03] tracking-[-0.04em] text-white xl:text-5xl">
                  Your thoughts deserve a place.
                </h2>

                <p className="mt-5 text-sm leading-7 text-violet-100/65">
                  Write about what you know, explore what others think,
                  and create something people want to remember.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-3">
                  <MiniStat number="01" label="Write" />
                  <MiniStat number="02" label="Publish" />
                  <MiniStat number="03" label="Connect" />
                  <MiniStat number="∞" label="Ideas" />
                </div>
              </div>

              <p className="text-[9px] font-semibold text-white/30">
                Start small. Write often.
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
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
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

function MiniStat({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
      <p className="text-lg font-black text-white">{number}</p>
      <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.15em] text-white/40">
        {label}
      </p>
    </div>
  );
}