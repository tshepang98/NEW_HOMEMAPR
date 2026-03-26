"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Input  from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

function validate(
  email: string,
  password: string,
  confirmPassword: string,
  firstName: string,
  lastName: string,
) {
  return {
    email:
      !email ? "Email is required" :
      !/\S+@\S+\.\S+/.test(email) ? "Enter a valid email" : "",
    firstName:
      !firstName.trim() ? "First name is required" : "",
    lastName:
      !lastName.trim() ? "Last name is required" : "",
    password:
      !password ? "Password is required" :
      password.length < 8 ? "Must be at least 8 characters" :
      !/[A-Z]/.test(password) ? "Include one uppercase letter" :
      !/[0-9]/.test(password) ? "Include one number" : "",
    confirmPassword:
      !confirmPassword ? "Please confirm your password" :
      confirmPassword !== password ? "Passwords do not match" : "",
  };
}

function passwordStrength(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

const STRENGTH = [
  { label: "Weak",   color: "bg-red-400" },
  { label: "Fair",   color: "bg-amber-400" },
  { label: "Good",   color: "bg-yellow-400" },
  { label: "Strong", color: "bg-green-500" },
];

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const redirectTo   = searchParams.get("next") ?? "/";
  const { register, loading, error } = useAuth();

  const [firstName,      setFirstName]      = useState("");
  const [lastName,       setLastName]       = useState("");
  const [email,           setEmail]           = useState("");
  const [password,        setPassword]        = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const errors  = validate(email, password, confirmPassword, firstName, lastName);
  const strength = password ? passwordStrength(password) : 0;

  function touch(field: keyof typeof touched) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    if (errors.email || errors.firstName || errors.lastName || errors.password || errors.confirmPassword) return;
    await register({
      email,
      password,
      confirmPassword,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    }, redirectTo);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4"
         style={{
           backgroundImage: "linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)",
           backgroundSize: "32px 32px",
         }}>
      <div className="w-full max-w-[420px]">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">

          {/* Header */}
          <div className="px-8 pt-8 pb-6 border-b border-gray-100">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
                <span className="text-white text-xs font-bold">H</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">HomeMapr</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-1">Create your account</h1>
            <p className="text-sm text-gray-500">Start listing properties in minutes</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="px-8 py-6 flex flex-col gap-4">
            {error && (
              <div className="flex items-center gap-2.5 px-3.5 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="First name"
                type="text"
                placeholder="John"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                onBlur={() => touch("firstName")}
                error={touched.firstName ? errors.firstName : ""}
                required
              />
              <Input
                label="Last name"
                type="text"
                placeholder="Doe"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                onBlur={() => touch("lastName")}
                error={touched.lastName ? errors.lastName : ""}
                required
              />
            </div>

            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => touch("email")}
              error={touched.email ? errors.email : ""}
              leftIcon={<Mail size={15} strokeWidth={1.75} />}
              required
            />

            <div className="flex flex-col gap-1.5">
              <Input
                label="Password"
                type="password"
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => touch("password")}
                error={touched.password ? errors.password : ""}
                leftIcon={<Lock size={15} strokeWidth={1.75} />}
                required
              />

              {password.length > 0 && (
                <>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1 flex-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div key={level} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          level <= strength ? STRENGTH[strength - 1].color : "bg-gray-100"
                        }`} />
                      ))}
                    </div>
                    <span className="text-xs text-gray-400 w-12 text-right">
                      {STRENGTH[strength - 1]?.label ?? ""}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {[
                      { ok: password.length >= 8, label: "At least 8 characters" },
                      { ok: /[A-Z]/.test(password), label: "One uppercase letter" },
                      { ok: /[0-9]/.test(password), label: "One number" },
                    ].map(({ ok, label }) => (
                      <div key={label} className="flex items-center gap-1.5">
                        <CheckCircle2 size={12} className={ok ? "text-green-500" : "text-gray-300"}
                                      strokeWidth={ok ? 2.5 : 1.5} />
                        <span className={`text-xs ${ok ? "text-green-600" : "text-gray-400"}`}>{label}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Input
              label="Confirm password"
              type="password"
              placeholder="Repeat your password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => touch("confirmPassword")}
              error={touched.confirmPassword ? errors.confirmPassword : ""}
              leftIcon={<Lock size={15} strokeWidth={1.75} />}
              required
            />

            <Button type="submit" fullWidth loading={loading} size="lg"
                    rightIcon={<ArrowRight size={15} strokeWidth={2} />}>
              Create account
            </Button>
          </form>

          <div className="px-8 pb-7 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link href="/login" className="text-gray-900 font-medium hover:underline underline-offset-2">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}