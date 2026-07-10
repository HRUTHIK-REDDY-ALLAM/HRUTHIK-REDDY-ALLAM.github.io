"use client";

import { motion } from "framer-motion";
import { Trophy, Medal } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Tilt3D from "./Tilt3D";
import { achievements } from "@/lib/data";

export default function Achievements() {
  return (
    <section id="achievements" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          kicker="Recognition"
          title="Achievements &"
          accent="Awards"
          subtitle="National-level wins that prove the work holds up under competition."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a, i) => (
            <motion.div
              key={a.title}
              initial={{ y: 44, opacity: 0, rotateY: i % 2 === 0 ? -32 : 32 }}
              whileInView={{ y: 0, opacity: 1, rotateY: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.75,
                delay: (i % 3) * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformPerspective: 900 }}
            >
            <Tilt3D
              max={11}
              className={`glass-panel shine relative h-full overflow-hidden rounded-2xl p-6 transition-colors duration-300 hover:border-white/15 hover:bg-white/[0.06] ${
                a.highlight ? "ring-1 ring-primary/30" : ""
              }`}
            >
              {a.highlight && (
                <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-primary/20 blur-[80px]" />
              )}
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      a.highlight
                        ? "animate-pulse-glow bg-primary/15 text-primary-light ring-1 ring-primary/30"
                        : "bg-secondary/10 text-secondary-light ring-1 ring-secondary/20"
                    }`}
                  >
                    {a.highlight ? <Trophy size={20} /> : <Medal size={20} />}
                  </span>
                  <span className="text-xs font-semibold tracking-wider text-text-muted">
                    {a.year}
                  </span>
                </div>
                <h3 className="font-display leading-snug font-bold text-white">
                  {a.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {a.description}
                </p>
              </div>
            </Tilt3D>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
