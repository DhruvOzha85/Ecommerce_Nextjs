"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { getSession, signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { useCartStore } from "@/lib/stores/cart.store";
import { type LoginInput, loginSchema } from "@/lib/validations/auth";

interface LoginFormProps {
  callbackUrl: string;
  googleEnabled: boolean;
  registered?: boolean;
}

export default function LoginForm({
  callbackUrl,
  googleEnabled,
  registered = false,
}: LoginFormProps) {
  const router = useRouter();
  const setItems = useCartStore((s) => s.setItems);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginInput) => {
    if (isSubmitting) return;
    setAuthError(null);
    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (!result || result.error) {
        setAuthError("Invalid email or password.");
        setIsSubmitting(false);
        return;
      }

      // Immediately synchronize guest cart with MongoDB before navigating
      const guestItems = useCartStore.getState().items.map((item) => ({
        productId: item.productId,
        variant: item.variant ?? "",
        quantity: item.quantity,
      }));

      const syncRes = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: guestItems, mode: "merge" }),
      });

      if (syncRes.ok) {
        const payload = await syncRes.json();
        if (payload?.success && Array.isArray(payload.data)) {
          setItems(payload.data);
          const session = await getSession();
          if (session?.user?.id && typeof window !== "undefined") {
            window.sessionStorage.setItem(`cart_synced_${session.user.id}`, "1");
          }
        }
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setAuthError("Unable to sign in right now. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {registered && (
        <div
          role="status"
          className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-900"
        >
          Account created successfully. Please sign in below.
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {authError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-stone-700"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            placeholder="you@example.com"
          />
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-stone-700"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
            placeholder="••••••••"
          />
          {errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-stone-200" />
            <span className="mx-3 shrink text-xs uppercase tracking-wider text-stone-400">
              or
            </span>
            <div className="flex-grow border-t border-stone-200" />
          </div>

          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
          >
            Continue with Google
          </button>
        </>
      )}

      <p className="text-center text-sm text-stone-600">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-medium text-amber-700 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
