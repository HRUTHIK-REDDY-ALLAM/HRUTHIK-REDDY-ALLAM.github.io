"use client";

import { motion } from "framer-motion";
import { BrainCircuit, LineChart, Server, Infinity as InfinityIcon, Code2 } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Tilt3D from "./Tilt3D";
import { skillGroups, marqueeTech } from "@/lib/data";

const icons: Record<string, React.ElementType> = {
  brain: BrainCircuit,
  chart: LineChart,
  server: Server,
  infinity: InfinityIcon,
  code: Code2,
};

export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          kicker="What I Work With"
          title="Skills &"
          accent="Technologies"
          subtitle="The stack I use to take AI agents from idea to enterprise production."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, gi) => {
            const Icon = icons[group.icon] ?? Code2;
            const isPrimary = group.accent === "primary";
            return (
              <motion.div
                key={group.title}
                initial={{ y: 48, opacity: 0, rotateX: -28 }}
                whileInView={{ y: 0, opacity: 1, rotateX: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.7,
                  delay: gi * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformPerspective: 1000 }}
                className={gi === 0 ? "md:col-span-2 lg:col-span-1" : ""}
              >
              <Tilt3D
                max={9}
                className="glass-panel shine h-full rounded-2xl p-6 transition-colors duration-300 hover:border-white/15 hover:bg-white/[0.06]"
              >
                <div className="mb-5 flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      isPrimary
                        ? "bg-primary/15 text-primary-light ring-1 ring-primary/25"
                        : "bg-secondary/15 text-secondary-light ring-1 ring-secondary/25"
                    }`}
                  >
                    <Icon size={22} />
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    {group.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill, si) => (
                    <motion.span
                      key={skill}
                      initial={{ scale: 0.8, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: gi * 0.1 + si * 0.03, duration: 0.35 }}
                      className={`cursor-default rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300 ${
                        isPrimary
                          ? "bg-white/5 text-text-secondary ring-1 ring-white/10 hover:bg-primary/20 hover:text-white hover:ring-primary/40"
                          : "bg-white/5 text-text-secondary ring-1 ring-white/10 hover:bg-secondary/20 hover:text-white hover:ring-secondary/40"
                      }`}
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </Tilt3D>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Tech marquee */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="relative mt-20"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background-dark to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background-dark to-transparent" />
        <div className="flex overflow-hidden border-y border-white/5 py-5">
          <div className="animate-marquee flex shrink-0 items-center gap-10 pr-10">
            {[...marqueeTech, ...marqueeTech].map((tech, i) => (
              <span
                key={`${tech}-${i}`}
                className="flex items-center gap-3 font-display text-sm font-semibold tracking-wider text-text-muted transition-colors hover:text-primary-light"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-primary to-secondary" />
                {tech.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
