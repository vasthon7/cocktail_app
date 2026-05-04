"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TranslatedInline } from "@/components/translated-inline";

export function SwipeNavigator({
  prevHref,
  nextHref,
  children,
}: {
  prevHref?: string | null;
  nextHref?: string | null;
  children: React.ReactNode;
}) {
  const router = useRouter();
  let touchStartX = 0;
  let touchEndX = 0;

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft" && prevHref) {
        router.push(prevHref);
      }

      if (event.key === "ArrowRight" && nextHref) {
        router.push(nextHref);
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [nextHref, prevHref, router]);

  function handleSwipe() {
    const deltaX = touchEndX - touchStartX;

    if (Math.abs(deltaX) < 48) {
      return;
    }

    if (deltaX < 0 && nextHref) {
      router.push(nextHref);
      return;
    }

    if (deltaX > 0 && prevHref) {
      router.push(prevHref);
    }
  }

  return (
    <div
      className="swipe-frame"
      onTouchStart={(event) => {
        touchStartX = event.changedTouches[0]?.clientX ?? 0;
      }}
      onTouchEnd={(event) => {
        touchEndX = event.changedTouches[0]?.clientX ?? 0;
        handleSwipe();
      }}
    >
      <div className="swipe-nav-controls">
        {prevHref ? (
          <Link href={prevHref} className="swipe-nav-button">
            <TranslatedInline ko="이전" en="Prev" />
          </Link>
        ) : (
          <span className="swipe-nav-button disabled-swipe-nav-button">
            <TranslatedInline ko="이전" en="Prev" />
          </span>
        )}
        {nextHref ? (
          <Link href={nextHref} className="swipe-nav-button">
            <TranslatedInline ko="다음" en="Next" />
          </Link>
        ) : (
          <span className="swipe-nav-button disabled-swipe-nav-button">
            <TranslatedInline ko="다음" en="Next" />
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
