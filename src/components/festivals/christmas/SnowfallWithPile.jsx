import { useEffect, useRef } from "react";

/**
 * Renders falling snowflakes on a full-viewport fixed canvas, tracks each
 * snowflake's landing position, and builds uneven snow mounds where they land.
 * The snow pile slowly melts/resets over time.
 */
export default function SnowfallWithPile({
  snowflakeCount = 60,
  maxPileHeight = 76,
  brushRadius = 40,
  zIndex = 50,
  /** Frame cap; 0 = every animation frame. */
  maxFps = 0,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const colWidth = 3; // px per heightmap column for organic, non-straight mounds
    let cols = Math.ceil(width / colWidth) + 1;
    let pile = new Float32Array(cols);
    let truck = { active: false, x: -160, speed: 4.5 };

    const truckWidth = 128;
    const truckHeight = 64;
    const truckSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">
      <!-- Dump bed -->
      <rect x="6" y="20" width="54" height="28" rx="3" fill="#DC2626"/>
      <rect x="10" y="24" width="46" height="4" rx="1" fill="#FACC15"/>
      <!-- Snow pile in bed -->
      <path d="M8 20 Q20 8 33 14 Q46 6 58 20 Z" fill="#F8FAFC"/>
      <!-- Cab -->
      <path d="M60 22 L86 22 L94 34 L94 48 L60 48 Z" fill="#B91C1C"/>
      <!-- Cab roof & snow -->
      <path d="M61 22 Q74 16 86 22 Z" fill="#F8FAFC"/>
      <!-- Windshield -->
      <polygon points="65,25 83,25 89,34 65,34" fill="#BAE6FD"/>
      <!-- Beacon light -->
      <rect x="68" y="13" width="12" height="5" rx="2" fill="#F59E0B"/>
      <circle cx="71" cy="15.5" r="1.5" fill="#FEF08A"/>
      <circle cx="77" cy="15.5" r="1.5" fill="#FEF08A"/>
      <!-- Headlight -->
      <rect x="90" y="37" width="4" height="4" rx="1" fill="#FEF08A"/>
      <!-- Snowplow blade touching bottom -->
      <path d="M96 42 L116 42 Q122 52 124 62 L100 62 Q96 52 96 42 Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.5"/>
      <rect x="100" y="59" width="24" height="3" fill="#334155"/>
      <!-- Wheels touching bottom (y=64) -->
      <circle cx="24" cy="54" r="10" fill="#1E293B"/>
      <circle cx="24" cy="54" r="5" fill="#94A3B8"/>
      <circle cx="78" cy="54" r="10" fill="#1E293B"/>
      <circle cx="78" cy="54" r="5" fill="#94A3B8"/>
    </svg>`;
    const truckImg = new Image();
    truckImg.src = `data:image/svg+xml;utf8,${encodeURIComponent(truckSvg)}`;

    const createFlake = (randomY = false) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -Math.random() * 40,
      radius: 1.5 + Math.random() * 3,
      speedY: 0.7 + Math.random() * 1.4,
      speedX: (Math.random() - 0.5) * 0.6,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.025,
      opacity: 0.55 + Math.random() * 0.45,
    });

    let flakes = Array.from({ length: snowflakeCount }, () =>
      createFlake(true),
    );

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const newCols = Math.ceil(width / colWidth) + 1;
      const nextPile = new Float32Array(newCols);
      const copyLen = Math.min(pile.length, newCols);
      for (let i = 0; i < copyLen; i++) {
        nextPile[i] = pile[i];
      }
      cols = newCols;
      pile = nextPile;
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e) => {
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      const centerCol = Math.floor(mouseX / colWidth);
      const radiusCols = Math.ceil(brushRadius / colWidth);

      // Only clear snow if the cursor is near/inside the snow pile at the bottom
      const localHeight =
        centerCol >= 0 && centerCol < cols ? pile[centerCol] : 0;
      if (mouseY < height - Math.max(localHeight, 12) - 16) return;

      for (let offset = -radiusCols; offset <= radiusCols; offset++) {
        const idx = centerCol + offset;
        if (idx < 0 || idx >= cols) continue;
        const dist = Math.abs(offset) / (radiusCols + 1);
        // Clear snow in the cursor's path with a soft edge
        pile[idx] = pile[idx] * dist * 0.35;
        if (pile[idx] < 0.5) pile[idx] = 0;
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const depositSnow = (x, radius) => {
      const centerCol = Math.max(
        0,
        Math.min(cols - 1, Math.floor(x / colWidth)),
      );
      // Deposit snow at the exact landing column and spill slightly to neighbors
      // so it forms natural uneven mounds rather than a flat line or thin spikes.
      const spread = Math.max(2, Math.round(radius * 1.8));
      const amount = radius * 1.1;

      for (let offset = -spread; offset <= spread; offset++) {
        const idx = centerCol + offset;
        if (idx < 0 || idx >= cols) continue;
        const falloff = 1 - Math.abs(offset) / (spread + 1);
        pile[idx] = Math.min(maxPileHeight, pile[idx] + amount * falloff);
      }
    };

    const relaxPile = () => {
      // Avalanche / angle-of-repose relaxation + slow continuous melting
      for (let i = 1; i < cols - 1; i++) {
        // Gentle smoothing only where slope is steep
        const diffLeft = pile[i] - pile[i - 1];
        const diffRight = pile[i] - pile[i + 1];
        if (diffLeft > 2.2) {
          const transfer = (diffLeft - 2.2) * 0.25;
          pile[i] -= transfer;
          pile[i - 1] += transfer;
        }
        if (diffRight > 2.2) {
          const transfer = (diffRight - 2.2) * 0.25;
          pile[i] -= transfer;
          pile[i + 1] += transfer;
        }
      }
    };

    const drawTruck = (tx) => {
      if (!truckImg.complete || truckImg.naturalWidth === 0) return;
      ctx.drawImage(
        truckImg,
        tx,
        height - truckHeight,
        truckWidth,
        truckHeight,
      );
    };

    const frameInterval = maxFps > 0 ? 1000 / maxFps : 0;
    let lastFrameAt = 0;

    const tick = (now) => {
      if (frameInterval && now - lastFrameAt < frameInterval) {
        animationFrameId = requestAnimationFrame(tick);
        return;
      }
      lastFrameAt = now;
      ctx.clearRect(0, 0, width, height);

      // Update & draw each snowflake
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayOffset += f.swaySpeed;
        f.x += f.speedX + Math.sin(f.swayOffset) * 0.45;
        f.y += f.speedY;

        // Wrap horizontally
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        // Check collision with the snow pile at this exact x
        const col = Math.max(0, Math.min(cols - 1, Math.floor(f.x / colWidth)));
        const groundY = height - pile[col];

        if (f.y + f.radius >= groundY) {
          depositSnow(f.x, f.radius);
          flakes[i] = createFlake(false);
          continue;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }

      relaxPile();

      // Draw the uneven snow pile at the bottom
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < cols; i++) {
        const x = i * colWidth;
        const y = height - pile[i];
        if (i === 0) {
          ctx.lineTo(x, y);
        } else {
          const prevX = (i - 1) * colWidth;
          const prevY = height - pile[i - 1];
          ctx.quadraticCurveTo(
            prevX,
            prevY,
            (prevX + x) / 2,
            (prevY + y) / 2,
          );
        }
      }
      ctx.lineTo(width, height - pile[cols - 1]);
      ctx.lineTo(width, height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(
        0,
        height - maxPileHeight,
        0,
        height,
      );
      grad.addColorStop(0, "rgba(255, 255, 255, 0.94)");
      grad.addColorStop(1, "rgba(224, 238, 252, 0.98)");
      ctx.fillStyle = grad;
      ctx.fill();

      // Trigger snow collector truck when pile reaches limit
      if (!truck.active) {
        let sum = 0;
        for (let i = 0; i < cols; i++) sum += pile[i];
        if (sum / cols >= 10) {
          truck.active = true;
          truck.x = -130;
        }
      }

      if (truck.active) {
        truck.x += truck.speed;
        const plowFrontCol = Math.min(
          cols - 1,
          Math.max(0, Math.floor((truck.x + 106) / colWidth)),
        );
        const plowBackCol = Math.max(0, Math.floor((truck.x + 85) / colWidth));
        for (let c = plowBackCol; c <= plowFrontCol; c++) {
          pile[c] = 0;
        }
        drawTruck(truck.x);
        if (truck.x > width + 40) {
          truck.active = false;
        }
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    const handleVisibility = () => {
      cancelAnimationFrame(animationFrameId);
      if (!document.hidden) animationFrameId = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [snowflakeCount, maxPileHeight, brushRadius, maxFps]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex,
        pointerEvents: "none",
      }}
    />
  );
}
