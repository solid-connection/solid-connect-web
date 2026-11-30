"use client";

import { useEffect, useState } from "react";

export function ScrollToTop({ scrollYThreshold = 400 }: { scrollYThreshold?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(
    function subscribeToScroll() {
      function updateVisibility() {
        setVisible(window.scrollY > scrollYThreshold);
      }
      updateVisibility();
      window.addEventListener("scroll", updateVisibility, { passive: true });
      return () => window.removeEventListener("scroll", updateVisibility);
    },
    [scrollYThreshold],
  );

  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Scroll to top"
      className="fixed bottom-20 left-1/2 flex h-10 w-10 -translate-x-1/2 transform items-center justify-center rounded-full bg-primary-100 p-0 text-primary shadow-lg"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      ↑
    </button>
  );
}
