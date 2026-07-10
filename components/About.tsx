"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { GraduationCap, MapPin, Briefcase, Trophy } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Tilt3D from "./Tilt3D";
import { stats, education, experience, profile } from "@/lib/data";

function Counter({
  value,
  suffix = "",
  prefix = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1600;
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function About() {
  return (
    <section id="about" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading kicker="Who I Am" title="About" accent="Me" />

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Bio card */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-strong shine rounded-2xl p-8 lg:col-span-3"
          >
            <h3 className="mb-4 font-display text-2xl font-bold text-white">
              AI engineer shipping agents to{" "}
              <span className="gradient-text-blue">production</span>
            </h3>
            <p className="leading-relaxed text-text-secondary">
              I&apos;m an AI/ML Engineer specializing in Agentic AI, LLMs,
              Retrieval-Augmented Generation, and scalable backend systems. At
              Personaas AI, I deploy autonomous agent workflows for enterprise
              clients like DishTV — systems that make context-aware decisions,
              execute tools reliably, and integrate cleanly with existing
              backends.
            </p>
            <p className="mt-4 leading-relaxed text-text-secondary">
              Beyond client work, I build multi-agent systems that push what
              autonomous AI can do — from forensic reasoning engines to
              production attendance automation used daily by an entire college.
              I&apos;m also a competitive programmer holding the LeetCode Knight
              badge and a Smart India Hackathon 2025 winner.
            </p>

            <div className="mt-6 flex flex-wrap gap-4 text-sm text-text-secondary">
              <span className="flex items-center gap-2">
                <MapPin size={15} className="text-primary-light" />
                {profile.location}
              </span>
              <span className="flex items-center gap-2">
                <Briefcase size={15} className="text-primary-light" />
                AI Forward Deployment Engineer @ Personaas AI
              </span>
              <span className="flex items-center gap-2">
                <Trophy size={15} className="text-secondary-light" />
                SIH 2025 Winner
              </span>
            </div>
          </motion.div>

          {/* Stats grid */}
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 gap-4 lg:col-span-2"
          >
            {stats.map((s) => (
              <Tilt3D
                key={s.label}
                max={14}
                className="glass-panel flex flex-col items-center justify-center rounded-2xl p-5 text-center transition-colors duration-300 hover:border-white/15 hover:bg-white/[0.06]"
              >
                <span className="font-display text-3xl font-bold text-white">
                  <Counter value={s.value} suffix={s.suffix} prefix={s.prefix ?? ""} />
                </span>
                <span className="mt-2 text-xs leading-snug text-text-muted">
                  {s.label}
                </span>
              </Tilt3D>
            ))}
          </motion.div>
        </div>

        {/* Experience timeline */}
        <div className="mt-20">
          <motion.h3
            initial={{ y: 24, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="mb-8 flex items-center gap-3 font-display text-2xl font-bold text-white"
          >
            <Briefcase size={22} className="text-primary-light" />
            Experience
          </motion.h3>

          {experience.map((job) => (
            <motion.div
              key={job.company}
              initial={{ y: 40, opacity: 0, rotateX: -18 }}
              whileInView={{ y: 0, opacity: 1, rotateX: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 1200 }}
              className="glass-panel-strong shine relative overflow-hidden rounded-2xl border-l-2 border-l-primary p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-xl font-bold text-white">
                    {job.role}
                  </h4>
                  <p className="mt-1 font-semibold text-primary-light">
                    {job.company} · {job.location}
                  </p>
                </div>
                <span className="glass-panel rounded-full px-4 py-1.5 text-sm text-text-secondary">
                  {job.period}
                </span>
              </div>
              <ul className="mt-5 space-y-3">
                {job.points.map((p, i) => (
                  <li key={i} className="flex gap-3 text-text-secondary">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-primary to-secondary" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                {job.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary-light ring-1 ring-primary/20"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Education */}
        <div className="mt-16">
          <motion.h3
            initial={{ y: 24, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6 }}
            className="mb-8 flex items-center gap-3 font-display text-2xl font-bold text-white"
          >
            <GraduationCap size={24} className="text-secondary-light" />
            Education
          </motion.h3>
          <div className="grid gap-5 md:grid-cols-2">
            {education.map((edu, i) => (
              <motion.div
                key={edu.school}
                initial={{ y: 40, opacity: 0, rotateY: i === 0 ? -22 : 22 }}
                whileInView={{ y: 0, opacity: 1, rotateY: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, delay: i * 0.12 }}
                style={{ transformPerspective: 1000 }}
              >
                <Tilt3D
                  max={8}
                  className="glass-panel h-full rounded-2xl p-6 transition-colors duration-300 hover:border-white/15 hover:bg-white/[0.06]"
                >
                  <h4 className="font-display font-bold text-white">{edu.school}</h4>
                  <p className="mt-1 text-sm text-text-secondary">{edu.degree}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-text-muted">{edu.period}</span>
                    <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary-light ring-1 ring-secondary/20">
                      {edu.score}
                    </span>
                  </div>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
