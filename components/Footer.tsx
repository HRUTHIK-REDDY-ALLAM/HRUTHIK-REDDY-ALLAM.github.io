"use client";

import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Heart, ArrowUp, Braces } from "lucide-react";
import { profile, navItems } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            <p className="font-display text-lg font-bold text-white">
              Hruthik<span className="gradient-text-blue">.dev</span>
            </p>
            <p className="mt-1 text-sm text-text-muted">
              AI/ML Engineer · Agentic AI · Hyderabad
            </p>
          </motion.div>

          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-text-secondary transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {[
              { icon: Github, href: profile.github, label: "GitHub" },
              { icon: Linkedin, href: profile.linkedin, label: "LinkedIn" },
              { icon: Braces, href: profile.leetcode, label: "LeetCode" },
              { icon: Mail, href: `mailto:${profile.email}`, label: "Email" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="glass-panel glass-card-hover flex h-10 w-10 items-center justify-center rounded-full text-text-secondary hover:text-white"
              >
                <Icon size={17} />
              </a>
            ))}
            <a
              href="#home"
              aria-label="Back to top"
              className="glow-on-hover ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-primary to-primary-dark text-white"
            >
              <ArrowUp size={17} />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-2 border-t border-white/5 pt-6 text-center text-xs text-text-muted">
          <p className="flex items-center gap-1.5">
            Built with <Heart size={12} className="text-secondary-light" /> using
            Next.js, Tailwind CSS &amp; Framer Motion
          </p>
          <p>© {new Date().getFullYear()} Hruthik Reddy Allam. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
