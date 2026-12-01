"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/forms/form-input";
import { CompanyBrandMark } from "@/components/shared/company-brand-mark";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login.schema";

interface LoginFormProps {
  companyName?: string;
  companyLogoUrl?: string | null;
}

function resolveSafeCallbackUrl(rawUrl: string | null): string {
  if (!rawUrl || !rawUrl.startsWith("/") || rawUrl.startsWith("//")) {
    return "/";
  }
  return rawUrl;
}

export function LoginForm({
  companyName = env.NEXT_PUBLIC_APP_NAME,
  companyLogoUrl,
}: LoginFormProps): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const methods = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSubmit = methods.handleSubmit(async (values) => {
    setAuthError(null);

    const res = await signIn("credentials", {
      email: values.email.trim(),
      password: values.password,
      redirect: false,
    });

    if (res.error) {
      const msg =
        res.code === "rate_limited"
          ? "Terlalu banyak percobaan, coba lagi sebentar."
          : "Email atau kata sandi salah. Silakan periksa kembali.";
      setAuthError(msg);
      toast.error(msg);
      return;
    }

    toast.success("Login berhasil! Mengalihkan...");
    const targetUrl = resolveSafeCallbackUrl(searchParams.get("callbackUrl"));
    methods.reset({ email: values.email.trim(), password: "" });
    router.replace(targetUrl);
    router.refresh();
  });

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
      <div className="mb-6 space-y-2 text-center">
        <CompanyBrandMark
          name={companyName}
          logoUrl={companyLogoUrl}
          size="lg"
          fallbackTone="soft"
          className="mx-auto"
        />
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          {companyName}
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Masuk untuk memantau armada kendaraan, data crew, dokumen, dan jadwal operasional.
        </p>
      </div>

      {authError ? (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
        >
          {authError}
        </div>
      ) : null}

      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <FormInput<LoginFormValues>
            name="email"
            type="email"
            label="Alamat Email"
            placeholder="operator@mitrasova.id"
            autoComplete="email"
            leftIcon={<Mail className="size-4" />}
            required
          />

          <div className="relative">
            <FormInput<LoginFormValues>
              name="password"
              type={showPassword ? "text" : "password"}
              label="Kata Sandi"
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              leftIcon={<Lock className="size-4" />}
              className="pr-10"
              required
            />
            <button
              type="button"
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              onClick={() => {
                setShowPassword((prev) => !prev);
              }}
              className="absolute top-[30px] right-2.5 flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          <Button
            type="submit"
            disabled={methods.formState.isSubmitting}
            className="mt-2 h-10 w-full gap-2 rounded-xl text-xs font-semibold shadow-xs"
          >
            {methods.formState.isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Memproses Login...</span>
              </>
            ) : (
              <span>Masuk</span>
            )}
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
