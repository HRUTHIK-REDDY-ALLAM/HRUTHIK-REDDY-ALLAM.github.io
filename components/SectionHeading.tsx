"use client";

import { motion } from "framer-motion";

export default function SectionHeading({
  kicker,
  title,
  accent,
  subtitle,
}: {
  kicker: string;
  title: string;
  accent: string;
  subtitle?: string;
}) {
  return (
    <motion.div
      initial={{ y: 40, opacity: 0, rotateX: -35 }}
      whileInView={{ y: 0, opacity: 1, rotateX: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 900 }}
      className="mb-14 text-center"
    >
      <p className="section-kicker mb-3 text-xs font-semibold text-primary-light">
        {kicker}
      </p>
      <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">
        {title} <span className="gradient-text">{accent}</span>
      </h2>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-text-secondary">{subtitle}</p>
      )}
      <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gradient-to-r from-primary to-secondary" />
    </motion.div>
  );
}
