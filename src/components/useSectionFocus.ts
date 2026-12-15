import { useEffect } from "react";

export default function useSectionFocus() {
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main > section:not(.hero)"
      )
    );

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const header = document.querySelector<HTMLElement>(".site-header");

    let frame = 0;

    function update() {
      frame = 0;

      const height = window.innerHeight;
      const headerHeight = header?.offsetHeight ?? 100;

      for (const section of sections) {
        // Measure content, excluding the section's outer padding.
        const children = Array.from(section.children);
        const bounds = children.map(child =>
          child.getBoundingClientRect()
        );

        const top = bounds.length
          ? Math.min(...bounds.map(rect => rect.top))
          : section.getBoundingClientRect().top;

        const bottom = bounds.length
          ? Math.max(...bounds.map(rect => rect.bottom))
          : section.getBoundingClientRect().bottom;

        // Enter: fade from 90% to 55% down the screen.
        const entering = (height * 0.9 - top) / (height * 0.35);

        // Exit: fade as the content's bottom approaches the header.
        const leaving =
          (bottom - headerHeight) / Math.max(1, height * 0.3);

        const visibility = Math.max(
          0,
          Math.min(1, entering, leaving)
        );

        section.style.setProperty(
          "--section-opacity",
          motionPreference.matches
            ? "1"
            : String(0.1 + visibility * 0.9)
        );
      }
    }

    function scheduleUpdate() {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    }

    const observer = new ResizeObserver(scheduleUpdate);

    sections.forEach(section => {
      section.classList.add("focus-section");
      observer.observe(section);
    });

    update();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    motionPreference.addEventListener("change", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();

      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      motionPreference.removeEventListener("change", scheduleUpdate);

      sections.forEach(section => {
        section.classList.remove("focus-section", "is-focused");
        section.style.removeProperty("--section-opacity");
      });
    };
  }, []);
}
