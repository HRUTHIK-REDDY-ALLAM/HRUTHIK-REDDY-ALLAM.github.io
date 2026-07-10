"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Cube3D from "./Cube3D";

function Gyroscope({ size = 130, accent = false }: { size?: number; accent?: boolean }) {
  const outer = accent ? "border-secondary/30" : "border-primary/30";
  const inner = accent ? "border-primary/25" : "border-secondary/25";
  const core = accent ? "bg-secondary-light/70" : "bg-primary-light/70";
  return (
    <div aria-hidden style={{ perspective: 800 }}>
      <div
        className="relative"
        style={{ width: size, height: size, transformStyle: "preserve-3d" }}
      >
        <div className={`gyro-a absolute inset-0 rounded-full border ${outer}`} />
        <div className={`gyro-b absolute inset-[14%] rounded-full border ${inner}`} />
        <div className={`gyro-c absolute inset-[28%] rounded-full border ${outer}`} />
        <div
          className={`absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${core}`}
        />
      </div>
    </div>
  );
}

function Crystal({ size = 22, accent = false }: { size?: number; accent?: boolean }) {
  return (
    <div aria-hidden style={{ width: size, height: size, perspective: 300 }}>
      <div
        className={`crystal-spin h-full w-full border ${
          accent
            ? "border-secondary/40 bg-secondary/[0.05]"
            : "border-primary/40 bg-primary/[0.05]"
        }`}
      />
    </div>
  );
}

export default function Background3D() {
  const { scrollYProgress } = useScroll();
  const drift1 = useTransform(scrollYProgress, [0, 1], [0, -260]);
  const drift2 = useTransform(scrollYProgress, [0, 1], [60, 320]);
  const drift3 = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const spin = useTransform(scrollYProgress, [0, 1], [0, 140]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Aurora glows */}
      <div className="animate-blob absolute -top-48 -left-48 h-[46rem] w-[46rem] rounded-full bg-primary/10 blur-[150px]" />
      <div
        className="animate-blob absolute -right-48 -bottom-48 h-[46rem] w-[46rem] rounded-full bg-secondary/10 blur-[150px]"
        style={{ animationDelay: "-8s" }}
      />

      {/* Perspective grid floor */}
      <div className="grid-floor absolute inset-x-[-10%] bottom-0 h-[36vh] origin-bottom opacity-40 [transform:perspective(700px)_rotateX(60deg)]" />

      {/* Floating 3D shapes — drift at different speeds while scrolling */}
      <motion.div
        style={{ y: drift1, rotate: spin }}
        className="absolute top-[14%] right-[6%] hidden md:block"
      >
        <Gyroscope size={150} />
      </motion.div>
      <motion.div
        style={{ y: drift2 }}
        className="absolute top-[58%] left-[4%] hidden md:block"
      >
        <Gyroscope size={100} accent />
      </motion.div>
      <motion.div
        style={{ y: drift3 }}
        className="animate-float absolute top-[42%] right-[15%] hidden lg:block"
      >
        <Crystal size={26} />
      </motion.div>
      <motion.div
        style={{ y: drift2 }}
        className="animate-float absolute top-[78%] left-[20%] hidden lg:block"
        // slower bob so the two crystals never sync up
      >
        <Crystal size={18} accent />
      </motion.div>
      <motion.div
        style={{ y: drift3 }}
        className="animate-float absolute top-[30%] left-[10%] hidden xl:block"
      >
        <Cube3D size={38} />
      </motion.div>
      <motion.div
        style={{ y: drift1 }}
        className="animate-float absolute top-[86%] right-[22%] hidden xl:block"
      >
        <Cube3D size={30} accent />
      </motion.div>

      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
