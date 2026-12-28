import type { MouseEvent } from "react";

type ViewTransitionLike = {
    ready: Promise<void>;
    finished: Promise<void>;
};

type DocumentWithTransition = Document & {
    startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

/**
 * Switches light/dark theme with an origin-aware circular reveal
 * (Motion UI: Theme switching + UX: Origin awareness + Interruptible motion).
 * Gracefully falls back when View Transitions API is unavailable or reduced motion is enabled.
 */
export function toggleVillageTheme(
    nextDark: boolean,
    event?: MouseEvent<HTMLElement>,
): void {
    if (typeof document === "undefined" || typeof window === "undefined") {
        return;
    }

    const applyTheme = () => {
        document.documentElement.classList.toggle("dark", nextDark);
        window.localStorage.setItem(
            "the-village-theme",
            nextDark ? "dark" : "light",
        );
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;
    const doc = document as DocumentWithTransition;

    if (prefersReducedMotion || typeof doc.startViewTransition !== "function") {
        applyTheme();
        return;
    }

    let originX = window.innerWidth - 48;
    let originY = 36;

    if (event?.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
    }

    const endRadius = Math.hypot(
        Math.max(originX, window.innerWidth - originX),
        Math.max(originY, window.innerHeight - originY),
    );

    const root = document.documentElement;
    root.style.setProperty("--theme-origin-x", `${originX}px`);
    root.style.setProperty("--theme-origin-y", `${originY}px`);
    root.style.setProperty("--theme-origin-r", `${endRadius}px`);

    const transition = doc.startViewTransition(() => {
        applyTheme();
    });

    transition.ready
        .then(() => {
            root.animate(
                {
                    clipPath: [
                        `circle(0px at ${originX}px ${originY}px)`,
                        `circle(${endRadius}px at ${originX}px ${originY}px)`,
                    ],
                },
                {
                    duration: 380,
                    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    pseudoElement: "::view-transition-new(root)",
                },
            );
        })
        .catch(() => {
            // Fallback already applied inside startViewTransition callback.
        });
}
