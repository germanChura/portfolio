"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Close } from "./icons";

const versions = [
  { id: "es", label: "Español", href: "/cv/german-chura-cv-es.pdf" },
  { id: "en", label: "English", href: "/cv/german-chura-cv-en.pdf" },
] as const;

type Lang = (typeof versions)[number]["id"];

export function CvModal({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("es");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const current = versions.find((v) => v.id === lang) ?? versions[0];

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
        Ver CV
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
                    <h2 id="cv-modal-title">Currículum</h2>
                    <div className="cv-modal-tabs" role="tablist" aria-label="Idioma del CV">
                      {versions.map((version) => (
                        <button
                          key={version.id}
                          type="button"
                          role="tab"
                          aria-selected={lang === version.id}
                          className={lang === version.id ? "is-active" : undefined}
                          onClick={() => setLang(version.id)}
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
                    aria-label="Cerrar"
                  >
                    <Close aria-hidden="true" />
                  </button>
                </div>

                <p className="cv-modal-hint">
                  Usa los controles del visor para hacer zoom o desplazarte.
                </p>

                <iframe
                  key={lang}
                  className="cv-modal-frame"
                  src={current.href}
                  title={`Currículum de German Chura (${current.label})`}
                />

                <div className="cv-modal-footer">
                  <a className="button button-ghost button-small" href={current.href} download>
                    Descargar PDF
                  </a>
                  <a
                    className="button button-small"
                    href={current.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Abrir en pestaña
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
