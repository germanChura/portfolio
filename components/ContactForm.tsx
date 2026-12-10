"use client";

import { useState, type FormEvent } from "react";
import type { Lang } from "@/lib/lang";
import { getUi } from "@/lib/ui";
import { siteConfig } from "@/lib/site";
import { ArrowUpRight } from "./icons";

export function ContactForm({ lang }: { lang: Lang }) {
  const f = getUi(lang).contact.form;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = encodeURIComponent(`${f.subject} — ${name}`);
    const body = encodeURIComponent(`${f.greeting}\n\n${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:${siteConfig.email}?subject=${subject}&body=${body}`;
    setOpened(true);
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="contact-name">{f.name}</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder={f.namePh}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">{f.email}</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={f.emailPh}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">{f.message}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          placeholder={f.messagePh}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
      </div>
      <div className="form-footer">
        <button type="submit" className="button">
          {f.send}
          <ArrowUpRight aria-hidden="true" />
        </button>
        <p aria-live="polite">{opened ? f.sentNote : f.note}</p>
      </div>
    </form>
  );
}
