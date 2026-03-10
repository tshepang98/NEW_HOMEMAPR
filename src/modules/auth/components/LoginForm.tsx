"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Input  from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

export default function LoginForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const redirectTo   = searchParams.get("next") ?? "/";
  const { login, loading, error } = useAuth();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [touched,  setTouched]  = useState({ email: false, password: false });

  const emailError    = touched.email    && !email    ? "Email is required"    : "";
  const passwordError = touched.password && !password ? "Password is required" : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!email || !password) return;
    await login({ email, password }, redirectTo);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4"
         style={{
           backgroundImage: "linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)",
           backgroundSize: "32px 32px",
         }}>
      <div className="w-full max-w-[400px]">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">

          {/* Header */}
          <div className="px-8 pt-8 pb-6 border-b border-gray-100">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
                <span className="text-white text-xs font-bold">H</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">HomeMapr</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-sm text-gray-500">Sign in to your account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="px-8 py-6 flex flex-col gap-4">
            {error && (
              <div className="flex items-center gap-2.5 px-3.5 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                {error}
              </div>
            )}

            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              error={emailError}
              leftIcon={<Mail size={15} strokeWidth={1.75} />}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              error={passwordError}
              leftIcon={<Lock size={15} strokeWidth={1.75} />}
              required
            />

            <div className="flex justify-end -mt-1">
              <Link href="/forgot-password" className="text-xs text-gray-500 hover:text-gray-900">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" fullWidth loading={loading} size="lg"
                    rightIcon={<ArrowRight size={15} strokeWidth={2} />}>
              Sign in
            </Button>
          </form>

          <div className="px-8 pb-7 text-center">
            <p className="text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-gray-900 font-medium hover:underline underline-offset-2">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}