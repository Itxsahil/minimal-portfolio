"use client"
import { useState } from "react";

export type MailDraft = {
  email: string;
  message: string;
};

type MailFormProps = {
  /** Kept by the parent, so closing the panel by accident loses nothing. */
  draft: MailDraft;
  onDraftChange: (draft: MailDraft) => void;
};

const validateEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// 16px text: iOS zooms the page when a smaller input is focused.
const field =
  "w-full rounded-xl bg-white/5 px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 ring-1 ring-white/10 outline-none transition focus:ring-white/30";

export const MailForm = ({ draft, onDraftChange }: MailFormProps) => {
  const [isMailSending, setIsMailSending] = useState(false);
  const [isMailSuccess, setIsMailSuccess] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setIsMailSuccess(false);

    // Same checks as the API route, so most mistakes never leave the page.
    const validationErrors: string[] = [];

    if (!draft.email || !validateEmail(draft.email)) {
      validationErrors.push("A valid email address is required.");
    }

    if (!draft.message || draft.message.trim().length < 10) {
      validationErrors.push("Message must be at least 10 characters long.");
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsMailSending(true);

    try {
      const res = await fetch("/api/mail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(draft),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors(data.errors || ["Something went wrong."]);
        return;
      }

      setIsMailSuccess(true);
      onDraftChange({ email: "", message: "" });

      setTimeout(() => setIsMailSuccess(false), 3000);
    } catch {
      setErrors(["Failed to send message. Try again later."]);
    } finally {
      setIsMailSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 px-5 pb-5">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-zinc-400">
          Email
        </span>
        <input
          type="email"
          autoComplete="email"
          className={field}
          placeholder="you@example.com"
          value={draft.email}
          onChange={(e) => onDraftChange({ ...draft, email: e.target.value })}
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-zinc-400">
          Message
        </span>
        <textarea
          rows={4}
          className={`${field} resize-none`}
          placeholder="Your message..."
          value={draft.message}
          onChange={(e) => onDraftChange({ ...draft, message: e.target.value })}
        />
      </label>

      {errors.length > 0 && (
        <div role="alert" className="space-y-1 text-sm text-rose-400">
          {errors.map((err) => (
            <div key={err}>{err}</div>
          ))}
        </div>
      )}

      <button
        type="submit"
        disabled={isMailSending}
        className={`w-full cursor-pointer rounded-xl py-2.5 text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-white/50 disabled:cursor-wait disabled:opacity-60 ${
          isMailSuccess
            ? "bg-emerald-500 text-white"
            : "bg-white text-neutral-950 hover:bg-zinc-200"
        }`}
      >
        {isMailSending ? "Sending..." : isMailSuccess ? "Sent. Thank you!" : "Send"}
      </button>

      <div aria-live="polite" className="sr-only">
        {isMailSuccess ? "Message sent." : ""}
      </div>
    </form>
  );
};
