"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Braces,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import SectionHeading from "./SectionHeading";
import { profile } from "@/lib/data";

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      form.reset();
      setTimeout(() => setStatus("idle"), 5000);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 5000);
    }
  }

  const contactInfo = [
    { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { icon: MapPin, label: "Location", value: profile.location },
  ];

  return (
    <section id="contact" className="relative overflow-hidden px-6 py-28">
      <div className="animate-blob absolute top-1/4 -left-40 h-96 w-96 rounded-full bg-primary/10 blur-[130px]" />
      <div
        className="animate-blob absolute -right-40 bottom-1/4 h-96 w-96 rounded-full bg-secondary/10 blur-[130px]"
        style={{ animationDelay: "-9s" }}
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <SectionHeading
          kicker="Let's Talk"
          title="Get In"
          accent="Touch"
          subtitle="Have an AI problem worth solving, an opportunity, or just want to talk agents? My inbox is open."
        />

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Contact info */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4 lg:col-span-2"
          >
            {contactInfo.map(({ icon: Icon, label, value, href }) => (
              <a
                key={label}
                href={href}
                className={`glass-panel glass-card-hover flex items-center gap-4 rounded-2xl p-5 ${
                  href ? "" : "pointer-events-none"
                }`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-light ring-1 ring-primary/25">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-xs tracking-wider text-text-muted uppercase">
                    {label}
                  </p>
                  <p className="font-medium break-all text-white">{value}</p>
                </div>
              </a>
            ))}

            <div className="flex gap-3 pt-2">
              {[
                { icon: Github, href: profile.github, label: "GitHub" },
                { icon: Linkedin, href: profile.linkedin, label: "LinkedIn" },
                { icon: Braces, href: profile.leetcode, label: "LeetCode" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="glass-panel glass-card-hover flex h-12 w-12 items-center justify-center rounded-xl text-text-secondary hover:text-white"
                >
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ x: 40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit}
            className="glass-panel-strong animated-border relative rounded-3xl p-8 lg:col-span-3"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm text-text-secondary">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  placeholder="Your name"
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm placeholder:text-text-muted"
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm text-text-secondary">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm placeholder:text-text-muted"
                />
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="subject" className="mb-2 block text-sm text-text-secondary">
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                required
                placeholder="What's this about?"
                className="glass-input w-full rounded-xl px-4 py-3 text-sm placeholder:text-text-muted"
              />
            </div>
            <div className="mt-5">
              <label htmlFor="message" className="mb-2 block text-sm text-text-secondary">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                placeholder="Tell me about your project or opportunity..."
                className="glass-input w-full resize-none rounded-xl px-4 py-3 text-sm placeholder:text-text-muted"
              />
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="glow-on-hover mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-3.5 font-semibold text-white disabled:opacity-60 sm:w-auto"
            >
              {status === "sending" ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <Send size={17} /> Send Message
                </>
              )}
            </button>

            {status === "sent" && (
              <motion.p
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mt-4 flex items-center gap-2 text-sm text-green-400"
              >
                <CheckCircle2 size={16} /> Message sent — I&apos;ll get back to you soon!
              </motion.p>
            )}
            {status === "error" && (
              <motion.p
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mt-4 flex items-center gap-2 text-sm text-secondary-light"
              >
                <AlertCircle size={16} /> Something went wrong — email me directly instead.
              </motion.p>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
}
