import { motion } from 'framer-motion';
import useMousePosition from '../hooks/useMousePosition';

const faceBaseClass = "absolute w-full h-full border border-outline-variant/80 bg-surface-container-lowest/5 flex items-center justify-center";

const InnerSquare = () => (
  <div className="w-[60%] h-[60%] border border-outline-variant/50 flex items-center justify-center">
    <div className="w-[20%] h-[20%] bg-outline-variant/20 rounded-full" />
  </div>
);

export default function WireframeAnimation() {
  const { x, y } = useMousePosition();

  return (
    <motion.div
      className="relative w-full h-full flex items-center justify-center opacity-60 pointer-events-none"
      style={{ perspective: '1200px' }}
      animate={{
        x: x * -20, // Opposite direction parallax
        y: y * -20,
        rotateX: y * 10,
        rotateY: x * -10
      }}
      transition={{ type: "spring", stiffness: 50, damping: 20 }}
    >

      {/* Decorative vertical lines */}
      <div className="absolute right-4 top-0 h-full w-[1px] bg-gradient-to-b from-transparent via-outline-variant/30 to-transparent" />
      <div className="absolute right-12 top-0 h-full w-[1px] bg-gradient-to-b from-transparent via-outline-variant/10 to-transparent" />

      {/* Main 3D Wireframe */}
      <motion.div
        className="relative w-48 h-48"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{
          rotateX: [0, 360],
          rotateY: [0, 360],
          rotateZ: [0, 360],
        }}
        transition={{
          duration: 40,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        {/* Front */}
        <div className={faceBaseClass} style={{ transform: 'translateZ(96px)' }}>
          <InnerSquare />
        </div>
        {/* Back */}
        <div className={faceBaseClass} style={{ transform: 'translateZ(-96px) rotateY(180deg)' }}>
          <InnerSquare />
        </div>
        {/* Right */}
        <div className={faceBaseClass} style={{ transform: 'translateX(96px) rotateY(90deg)' }}>
          <InnerSquare />
        </div>
        {/* Left */}
        <div className={faceBaseClass} style={{ transform: 'translateX(-96px) rotateY(-90deg)' }}>
          <InnerSquare />
        </div>
        {/* Top */}
        <div className={faceBaseClass} style={{ transform: 'translateY(-96px) rotateX(90deg)' }}>
          <InnerSquare />
        </div>
        {/* Bottom */}
        <div className={faceBaseClass} style={{ transform: 'translateY(96px) rotateX(-90deg)' }}>
          <InnerSquare />
        </div>
      </motion.div>

      {/* Decorative Crosshair */}
      <div className="absolute left-1/4 top-1/4 w-4 h-4 border-l border-t border-outline-variant/40" />
      <div className="absolute left-1/4 bottom-1/4 w-4 h-4 border-l border-b border-outline-variant/40" />

    </motion.div>
  );
}
