import { useEffect, useRef } from "react";
import { startAsciiAnimation } from "../animation/asciiAnimation";

export default function AsciiWordmark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return startAsciiAnimation(
      canvas,
      `${import.meta.env.BASE_URL}caitlyn-ascii.txt`
    );
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-canvas"
      aria-hidden="true"
    />
  );
}