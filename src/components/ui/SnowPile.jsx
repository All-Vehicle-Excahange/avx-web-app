import { useEffect, useRef } from "react";

/**
 * Renders a subtle, organic snow pile at the bottom of the viewport
 * that gradually accumulates from falling snow and slowly melts/resets.
 */
export default function SnowPile({
  maxHeight = 36,
  accumulationRate = 0.045,
  meltRate = 0.09,
  holdDurationMs = 4000,
  zIndex = 50,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = window.innerWidth;
    const height = maxHeight + 12;
    const step = 4; // px per heightmap column
    let cols = Math.ceil(width / step) + 1;
    let heights = new Float32Array(cols);
    let phase = "accumulating"; // "accumulating" | "holding" | "melting"
    let holdStart = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const newCols = Math.ceil(width / step) + 1;
      const nextHeights = new Float32Array(newCols);
      const copyLen = Math.min(heights.length, newCols);
      for (let i = 0; i < copyLen; i++) {
        nextHeights[i] = heights[i];
      }
      cols = newCols;
      heights = nextHeights;
    };

    resize();
    window.addEventListener("resize", resize);

    const smoothHeights = () => {
      // Gentle diffusion pass so snow forms soft drifts
      for (let i = 1; i < cols - 1; i++) {
        heights[i] =
          heights[i] * 0.7 + (heights[i - 1] + heights[i + 1]) * 0.15;
      }
    };

    const tick = (now) => {
      ctx.clearRect(0, 0, width, height);

      if (phase === "accumulating") {
        // Drop a few virtual snowflakes onto random columns
        const drops = Math.max(4, Math.floor(cols / 18));
        for (let d = 0; d < drops; d++) {
          const idx = Math.floor(Math.random() * cols);
          const amount = accumulationRate * (0.6 + Math.random() * 1.4);
          heights[idx] = Math.min(maxHeight, heights[idx] + amount);
          if (idx > 0) heights[idx - 1] = Math.min(maxHeight, heights[idx - 1] + amount * 0.5);
          if (idx < cols - 1) heights[idx + 1] = Math.min(maxHeight, heights[idx + 1] + amount * 0.5);
        }
        smoothHeights();

        // Check if average height is near maxHeight
        let sum = 0;
        for (let i = 0; i < cols; i++) sum += heights[i];
        if (sum / cols >= maxHeight * 0.78) {
          phase = "holding";
          holdStart = now;
        }
      } else if (phase === "holding") {
        if (now - holdStart >= holdDurationMs) {
          phase = "melting";
        }
      } else if (phase === "melting") {
        let maxRemaining = 0;
        for (let i = 0; i < cols; i++) {
          heights[i] = Math.max(0, heights[i] - meltRate * (0.8 + Math.random() * 0.4));
          if (heights[i] > maxRemaining) maxRemaining = heights[i];
        }
        smoothHeights();
        if (maxRemaining <= 0.25) {
          heights.fill(0);
          phase = "accumulating";
        }
      }

      // Draw the snow pile as a smooth filled path with subtle gradient
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < cols; i++) {
        const x = i * step;
        const y = height - heights[i];
        if (i === 0) {
          ctx.lineTo(x, y);
        } else {
          const prevX = (i - 1) * step;
          const prevY = height - heights[i - 1];
          const midX = (prevX + x) / 2;
          const midY = (prevY + y) / 2;
          ctx.quadraticCurveTo(prevX, prevY, midX, midY);
        }
      }
      ctx.lineTo(width, height - heights[cols - 1]);
      ctx.lineTo(width, height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, height - maxHeight, 0, height);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
      grad.addColorStop(1, "rgba(226, 238, 252, 0.98)");
      ctx.fillStyle = grad;
      ctx.fill();

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [maxHeight, accumulationRate, meltRate, holdDurationMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        width: "100vw",
        height: `${maxHeight + 12}px`,
        zIndex,
        pointerEvents: "none",
      }}
    />
  );
}
