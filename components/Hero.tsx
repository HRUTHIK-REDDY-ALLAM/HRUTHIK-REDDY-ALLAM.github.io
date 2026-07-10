"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  ChevronDown,
  Code2,
  Braces,
} from "lucide-react";
import { profile } from "@/lib/data";
import ParticleField from "./ParticleField";
import Cube3D from "./Cube3D";

function useTypewriter(words: string[], typeMs = 70, eraseMs = 35, holdMs = 1800) {
  const [text, setText] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[wordIdx % words.length];
    let delay = deleting ? eraseMs : typeMs;

    if (!deleting && text === word) delay = holdMs;
    else if (deleting && text === "") delay = 350;

    const t = setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setWordIdx((i) => (i + 1) % words.length);
      } else {
        setText(word.slice(0, text.length + (deleting ? -1 : 1)));
      }
    }, delay);

    return () => clearTimeout(t);
  }, [text, deleting, wordIdx, words, typeMs, eraseMs, holdMs]);

  return text;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const item = {
  hidden: { y: 28, opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Hero() {
  const typed = useTypewriter(profile.roles);

  // Mouse-driven 3D parallax for the whole hero block
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smx = useSpring(mx, { stiffness: 55, damping: 18 });
  const smy = useSpring(my, { stiffness: 55, damping: 18 });
  const rotateY = useTransform(smx, [0, 1], [-6, 6]);
  const rotateX = useTransform(smy, [0, 1], [4, -4]);
  const blobX = useTransform(smx, [0, 1], [24, -24]);
  const blobY = useTransform(smy, [0, 1], [18, -18]);

  return (
    <section
      id="home"
      onMouseMove={(e) => {
        mx.set(e.clientX / window.innerWidth);
        my.set(e.clientY / window.innerHeight);
      }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6"
    >
      {/* 3D particle network */}
      <ParticleField className="absolute inset-0 h-full w-full opacity-60" />

      {/* Ambient blobs — drift against the cursor for depth */}
      <motion.div
        style={{ x: blobX, y: blobY }}
        className="animate-blob absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-primary/15 blur-[120px]"
      />
      <motion.div
        style={{ x: blobY, y: blobX }}
        className="animate-blob absolute -right-32 -bottom-32 h-[28rem] w-[28rem] rounded-full bg-secondary/15 blur-[120px]"
        transition={{ delay: -7 }}
      />

      {/* Floating 3D cubes */}
      <div className="animate-float absolute top-[24%] left-[10%] hidden lg:block" style={{ animationDelay: "-2s" }}>
        <Cube3D size={52} />
      </div>
      <div className="animate-float absolute right-[9%] bottom-[22%] hidden lg:block">
        <Cube3D size={76} accent />
      </div>
      <div className="animate-pulse-glow absolute top-1/3 right-1/4 hidden h-2 w-2 rounded-full bg-primary-light lg:block" />
      <div
        className="animate-pulse-glow absolute bottom-1/3 left-1/5 hidden h-1.5 w-1.5 rounded-full bg-secondary-light lg:block"
        style={{ animationDelay: "-1.5s" }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          transformPerspective: 1400,
        }}
        className="relative z-10 mx-auto max-w-4xl text-center"
      >
        <motion.div variants={item} style={{ z: 30 }} className="mb-6 flex justify-center">
          <span className="glass-panel flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-text-secondary">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            Available for AI engineering opportunities
          </span>
        </motion.div>

        <motion.h1
          variants={item}
          style={{ z: 60 }}
          className="font-display text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          Hi, I&apos;m <span className="gradient-text">{profile.firstName}</span>
        </motion.h1>

        <motion.div
          variants={item}
          style={{ z: 45 }}
          className="mt-5 flex h-10 items-center justify-center font-display text-xl text-text-secondary sm:text-2xl"
        >
          <Code2 size={20} className="mr-3 text-primary-light" />
          <span className="typing-caret text-white">{typed}</span>
        </motion.div>

        <motion.p
          variants={item}
          style={{ z: 30 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary"
        >
          {profile.tagline}
        </motion.p>

        <motion.div
          variants={item}
          style={{ z: 50 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#projects"
            className="glow-on-hover group flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-dark px-7 py-3.5 font-semibold text-white"
          >
            View My Work
            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>
          <a
            href="#contact"
            className="glass-panel glass-card-hover rounded-full px-7 py-3.5 font-semibold text-white"
          >
            Get In Touch
          </a>
        </motion.div>

        <motion.div
          variants={item}
          style={{ z: 35 }}
          className="mt-10 flex items-center justify-center gap-3"
        >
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
              className="glass-panel glass-card-hover flex h-11 w-11 items-center justify-center rounded-full text-text-secondary hover:text-white"
            >
              <Icon size={19} />
            </a>
          ))}
        </motion.div>
      </motion.div>

      <a
        href="#about"
        aria-label="Scroll to about"
        className="scroll-indicator absolute bottom-8 left-1/2 -translate-x-1/2 text-text-muted transition-colors hover:text-white"
      >
        <ChevronDown size={26} />
      </a>
    </section>
  );
}
