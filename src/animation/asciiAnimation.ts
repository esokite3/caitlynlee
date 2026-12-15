type Particle = {
  character: string;
  column: number;
  row: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

type Layout = {
  left: number;
  top: number;
  fontSize: number;
  cellWidth: number;
  interaction: number;
};

const FONT = '"Courier New", monospace';
const COLOR = "#1C58A6";

function parseArt(text: string) {
  const lines = text.replace(/\r/g, "").split("\n");

  while (lines.length && lines.at(-1) === "") {
    lines.pop();
  }

  const particles: Particle[] = [];
  let columns = 1;

  lines.forEach((line, row) => {
    const characters = Array.from(line);
    columns = Math.max(columns, characters.length);

    characters.forEach((character, column) => {
      if (!character.trim()) return;

      particles.push({
        character,
        column,
        row,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
      });
    });
  });

  return {
    particles,
    columns,
    rows: Math.max(1, lines.length),
  };
}

function calculateLayout(
  width: number,
  height: number,
  columns: number,
  rows: number,
  characterRatio: number
): Layout {
  const progress = Math.min(
    Math.max(window.scrollY / (height * 0.65), 0),
    1
  );

  const eased = progress * progress * (3 - 2 * progress);

  // Fit the opening artwork to both the width and height.
  const heroWidth = Math.min(
    width * 0.9,
    1100,
    (height * 0.6 * columns * characterRatio) / rows
  );

  const headerWidth = Math.min(heroWidth, width * 0.45, 260);
  const artWidth = heroWidth + (headerWidth - heroWidth) * eased;

  const fontSize = artWidth / (columns * characterRatio);
  const artHeight = rows * fontSize;
  const heroTop = (height - artHeight) / 2;

  return {
    left: (width - artWidth) / 2,
    top: heroTop + (20 - heroTop) * eased,
    fontSize,
    cellWidth: fontSize * characterRatio,
    interaction: 1 - eased,
  };
}

function updateParticle(
  particle: Particle,
  homeX: number,
  homeY: number,
  pointer: { x: number; y: number },
  radius: number,
  interaction: number,
  delta: number,
  snap: boolean
) {
  if (snap) {
    particle.x = homeX;
    particle.y = homeY;
    particle.vx = 0;
    particle.vy = 0;
    return;
  }

  particle.vx += (homeX - particle.x) * 0.07 * delta;
  particle.vy += (homeY - particle.y) * 0.07 * delta;

  const dx = particle.x - pointer.x;
  const dy = particle.y - pointer.y;
  const distance = Math.hypot(dx, dy);

  if (distance < radius && interaction > 0) {
    const force = (1 - distance / radius) * 2.2 * interaction;
    const directionX = distance > 0 ? dx / distance : 1;
    const directionY = distance > 0 ? dy / distance : 0;

    particle.vx += directionX * force * delta;
    particle.vy += directionY * force * delta;
  }

  const damping = Math.pow(0.6, delta);

  particle.vx *= damping;
  particle.vy *= damping;
  particle.x += particle.vx * delta;
  particle.y += particle.vy * delta;
}

export function startAsciiAnimation(
  canvas: HTMLCanvasElement,
  source: string
): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const ctx = context;
  const header = document.querySelector<HTMLElement>(".site-header");
  const scrollHint =
    document.querySelector<HTMLElement>(".scroll-hint");
  const controller = new AbortController();
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let particles: Particle[] = [];
  let columns = 1;
  let rows = 1;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let frame = 0;
  let previousTime = 0;
  let initialized = false;
  let disposed = false;
  let loadFailed = false;
  let revealPending = true;

  const pointer = { x: -10000, y: -10000 };

  ctx.font = `bold 100px ${FONT}`;
  const characterRatio = ctx.measureText("M").width / 100;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    initialized = false;
  }

  function movePointer(event: PointerEvent) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  function clearPointer() {
    pointer.x = -10000;
    pointer.y = -10000;
  }

  function draw(time: number) {
    if (disposed) return;

    const delta = previousTime
      ? Math.min((time - previousTime) / 16.667, 2)
      : 1;

    previousTime = time;
    ctx.clearRect(0, 0, width, height);

    if (scrollHint) {
      const opacity = Math.max(0, 1 - window.scrollY / 120);

      scrollHint.style.opacity = String(opacity);
      scrollHint.style.visibility = opacity === 0 ? "hidden" : "visible";
    }

    if (particles.length) {
      const layout = calculateLayout(
        width,
        height,
        columns,
        rows,
        characterRatio
      );

      const collapsed = window.scrollY >= height * 0.65;
      header?.classList.toggle("is-visible", collapsed);

      ctx.font = `bold ${layout.fontSize}px ${FONT}`;
      ctx.textBaseline = "top";
      ctx.fillStyle = COLOR;

      const radius = Math.min(100, width * 0.15);
      const reducedMotion = motionPreference.matches;

      // Skip the opening reveal if the page loads already scrolled.
      const reveal = 
        revealPending &&
        !reducedMotion &&
        window.scrollY < 10;

      const snap = (!initialized && !reveal) || reducedMotion;

      for (const particle of particles) {
        const homeX = layout.left + particle.column * layout.cellWidth;
        const homeY = layout.top + particle.row * layout.fontSize;

        if (reveal) {
          const edge = Math.floor(Math.random() * 4);
          const margin = 30 + Math.random() * 60;

          switch (edge) {
            case 0: // Top
              particle.x = Math.random() * width;
              particle.y = -margin;
              break;

            case 1: // Right
              particle.x = width + margin;
              particle.y = Math.random() * height;
              break;

            case 2: // Bottom
              particle.x = Math.random() * width;
              particle.y = height + margin;
              break;

            default: // Left
              particle.x = -margin;
              particle.y = Math.random() * height;
          }

          particle.vx = 0;
          particle.vy = 0;
        }

        updateParticle(
          particle,
          homeX,
          homeY,
          pointer,
          radius,
          layout.interaction,
          delta,
          snap
        );

        ctx.fillText(particle.character, particle.x, particle.y);
      }

      initialized = true;
      revealPending = false;
    } else if (loadFailed) {
      ctx.font = `28px ${FONT}`;
      ctx.fillStyle = COLOR;
      ctx.textAlign = "center";
      ctx.fillText("Caitlyn Lee", width / 2, height / 2);
      ctx.textAlign = "start";
    }

    frame = requestAnimationFrame(draw);
  }

  async function loadArt() {
    try {
      const response = await fetch(source, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Could not load ASCII art: ${response.status}`);
      }

      const text = await response.text();
      if (disposed) return;

      const parsed = parseArt(text);

      if (!parsed.particles.length) {
        throw new Error("The ASCII file is empty.");
      }

      particles = parsed.particles;
      columns = parsed.columns;
      rows = parsed.rows;
    } catch (error) {
      if (disposed) return;

      loadFailed = true;
      console.error(error);
    }
  }

  resize();
  void loadArt();
  frame = requestAnimationFrame(draw);

  window.addEventListener("resize", resize);
  window.addEventListener("pointerdown", movePointer, { passive: true });
  window.addEventListener("pointerup", clearPointer);
  window.addEventListener("pointercancel", clearPointer);
    window.addEventListener("pointermove", movePointer);
  window.addEventListener("blur", clearPointer);
  document.addEventListener("pointerleave", clearPointer);

  return () => {
    disposed = true;
    controller.abort();
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointerdown", movePointer);
    window.removeEventListener("pointerup", clearPointer);
    window.removeEventListener("pointercancel", clearPointer);
    window.removeEventListener("pointermove", movePointer);
    window.removeEventListener("blur", clearPointer);
    document.removeEventListener("pointerleave", clearPointer);
    header?.classList.remove("is-visible");
  };
}