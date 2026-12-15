import type { MouseEvent, ReactNode } from "react";

type SectionLinkProps = {
  href: `#${string}`;
  children?: ReactNode;
  className?: string;
  "aria-label"?: string;
};

export default function SectionLink({
  href,
  children,
  ...props
}: SectionLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const header = document.querySelector<HTMLElement>(".site-header");
    const headerHeight = header?.offsetHeight ?? 100;
    const sectionPadding = parseFloat(getComputedStyle(target).paddingTop);

    const destination =
    href === "#top"
        ? 0
        : window.scrollY +
        target.getBoundingClientRect().top +
        sectionPadding -
        headerHeight -
        32;

    window.scrollTo({
    top: Math.max(0, destination),
    behavior: reducedMotion ? "instant" : "smooth",
    });

    if (window.location.hash !== href) {
      window.history.pushState(null, "", href);
    }

    // Leave the ASCII opening animation in control of the top section.
    if (!reducedMotion && href !== "#top") {
      target.getAnimations().forEach(animation => animation.cancel());

      target.animate(
        [
          { opacity: 0.35, transform: "translateY(16px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 700,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        }
      );
    }

    // Move keyboard focus to the destination without another scroll.
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  return (
    <a {...props} href={href} onClick={handleClick}>
      {children}
    </a>
  );
}
