export default function Cube3D({
  size = 56,
  accent = false,
  className = "",
}: {
  size?: number;
  accent?: boolean;
  className?: string;
}) {
  const half = size / 2;
  const faces = [
    `rotateY(0deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];

  return (
    <div
      aria-hidden
      className={`pointer-events-none ${className}`}
      style={{ perspective: 600 }}
    >
      <div
        className="cube-spin relative"
        style={{ width: size, height: size, transformStyle: "preserve-3d" }}
      >
        {faces.map((transform, i) => (
          <div
            key={i}
            className={`absolute inset-0 rounded-sm border ${
              accent
                ? "border-secondary/35 bg-secondary/[0.04]"
                : "border-primary/35 bg-primary/[0.04]"
            }`}
            style={{ transform }}
          />
        ))}
      </div>
    </div>
  );
}
