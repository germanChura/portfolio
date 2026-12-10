"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/lib/lang";
import { getUi } from "@/lib/ui";
import { Close } from "./icons";

const versions = [
  { id: "es", label: "Español", href: "/cv/german-chura-cv-es.pdf" },
  { id: "en", label: "English", href: "/cv/german-chura-cv-en.pdf" },
] as const;

type Lang2 = (typeof versions)[number]["id"];

export function CvModal({ className, lang }: { className?: string; lang: Lang }) {
  const t = getUi(lang);
  const [open, setOpen] = useState(false);
  const [lang2, setLang2] = useState<Lang2>(lang);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const current = versions.find((v) => v.id === lang2) ?? versions[0];

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        className={className}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        {t.cv.trigger}
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="cv-modal-overlay"
              role="presentation"
              onClick={(event) => {
                if (event.target === event.currentTarget) close();
              }}
            >
              <div
                className="cv-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cv-modal-title"
              >
                <div className="cv-modal-header">
                  <div className="cv-modal-heading">
                    <h2 id="cv-modal-title">{t.cv.title}</h2>
                    <div className="cv-modal-tabs" role="tablist" aria-label={t.lang.label}>
                      {versions.map((version) => (
                        <button
                          key={version.id}
                          type="button"
                          role="tab"
                          aria-selected={lang2 === version.id}
                          className={lang2 === version.id ? "is-active" : undefined}
                          onClick={() => setLang2(version.id)}
                        >
                          {version.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    ref={closeRef}
                    className="cv-modal-close"
                    onClick={close}
                    aria-label={t.cv.close}
                  >
                    <Close aria-hidden="true" />
                  </button>
                </div>

                <p className="cv-modal-hint">{t.cv.hint}</p>

                <iframe
                  key={lang2}
                  className="cv-modal-frame"
                  src={current.href}
                  title={`${t.cv.title} — German Chura (${current.label})`}
                />

                <div className="cv-modal-footer">
                  <a className="button button-ghost button-small" href={current.href} download>
                    {t.cv.download}
                  </a>
                  <a
                    className="button button-small"
                    href={current.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t.cv.openTab}
                  </a>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
