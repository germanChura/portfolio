"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Lang } from "@/lib/lang";
import { getUi } from "@/lib/ui";

export function LanguageToggle({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const t = getUi(lang);
  const next: Lang = lang === "es" ? "en" : "es";

  const toggle = () => {
    document.cookie = `lang=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    document.documentElement.lang = next;
    startTransition(() => router.refresh());
  };

  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={toggle}
      aria-label={t.lang.switchTo}
      title={t.lang.switchTo}
      disabled={pending}
    >
      <span className={lang === "es" ? "is-active" : undefined}>ES</span>
      <span aria-hidden="true" className="lang-toggle-sep">
        /
      </span>
      <span className={lang === "en" ? "is-active" : undefined}>EN</span>
    </button>
  );
}
