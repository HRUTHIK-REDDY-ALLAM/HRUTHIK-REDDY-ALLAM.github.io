"use client";

import { motion } from "framer-motion";
import { FolderGit2, Sparkle, CheckCircle2 } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Tilt3D from "./Tilt3D";
import { projects } from "@/lib/data";

export default function Projects() {
  return (
    <section id="projects" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          kicker="Featured Work"
          title="Best"
          accent="Projects"
          subtitle="Multi-agent systems and production AI — built to solve real problems, deployed to real users."
        />

        <div className="space-y-10">
          {projects.map((project, pi) => (
            <motion.article
              key={project.title}
              initial={{ y: 60, opacity: 0, rotateX: -14 }}
              whileInView={{ y: 0, opacity: 1, rotateX: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 1400 }}
            >
            <Tilt3D
              max={4}
              className="glass-panel-strong shine animated-border relative overflow-hidden rounded-3xl p-8 transition-colors duration-500 hover:border-white/15 md:p-10"
            >
              {/* Corner glow accent */}
              <div
                className={`pointer-events-none absolute -top-24 h-56 w-56 rounded-full blur-[100px] transition-opacity duration-700 group-hover:opacity-100 ${
                  pi % 2 === 0
                    ? "-right-24 bg-primary/25 opacity-40"
                    : "-left-24 bg-secondary/25 opacity-40"
                }`}
              />

              <div className="relative z-10 grid gap-8 lg:grid-cols-5">
                <div className="lg:col-span-3">
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        pi % 2 === 0
                          ? "bg-primary/15 text-primary-light ring-1 ring-primary/25"
                          : "bg-secondary/15 text-secondary-light ring-1 ring-secondary/25"
                      }`}
                    >
                      <Sparkle size={12} />
                      {project.category}
                    </span>
                    <span className="text-sm text-text-muted">{project.period}</span>
                  </div>

                  <h3 className="font-display text-3xl font-bold text-white transition-colors duration-300 group-hover:text-primary-light">
                    {project.title}
                  </h3>
                  <p className="mt-1 font-medium text-text-secondary">
                    {project.subtitle}
                  </p>
                  <p className="mt-4 leading-relaxed text-text-secondary">
                    {project.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-text-secondary ring-1 ring-white/10 transition-colors duration-300 hover:text-white"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <div className="glass-panel h-full rounded-2xl p-6">
                    <h4 className="mb-4 flex items-center gap-2 font-display text-sm font-bold tracking-wider text-white uppercase">
                      <FolderGit2 size={16} className="text-primary-light" />
                      Key Highlights
                    </h4>
                    <ul className="space-y-3">
                      {project.highlights.map((h, i) => (
                        <motion.li
                          key={i}
                          initial={{ x: 24, opacity: 0 }}
                          whileInView={{ x: 0, opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.15 + i * 0.1, duration: 0.5 }}
                          className="flex gap-3 text-sm leading-relaxed text-text-secondary"
                        >
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-primary-light"
                          />
                          {h}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Tilt3D>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
