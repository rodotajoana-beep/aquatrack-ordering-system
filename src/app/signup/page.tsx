"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import AuthCard from "@/components/AuthCard";
import Field from "@/components/Field";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone } },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    if (data.session) {
      router.push("/");
      router.refresh();
      return;
    }
    setMessage("Account created. Check your email to confirm, then log in.");
    setLoading(false);
  }

  return (
    <AuthCard title="Create an account" subtitle="Customers can order water refills online.">
      <form onSubmit={handleSubmit}>
        <Field label="Full name" icon={User} required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Field label="Contact number" icon={Phone} type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Field label="Email" icon={Mail} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password (at least 6 characters)" icon={Lock} type="password" required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
        <button type="submit" disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-ocean font-semibold text-white transition hover:bg-ocean-dark disabled:opacity-60">
          <UserPlus size={16} aria-hidden /> {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-ocean underline">Log in</Link>
      </p>
    </AuthCard>
  );
}