import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

/**
 * Mask Rise + Word Stagger (Typography #4, #6 + UX: Staggering, Slow in/out).
 * Reveals headline words rising cleanly from behind an overflow mask.
 */
export function MaskRiseText({
    text,
    className = "",
    staggerMs = 45,
}: {
    text: string;
    className?: string;
    staggerMs?: number;
}) {
    const words = text.trim().split(/\s+/);

    return (
        <span className={`ux-mask-line ${className}`.trim()}>
            {words.map((word, idx) => (
                <Fragment key={`${word}-${idx}`}>
                    <span className="ux-mask-slot">
                        <span
                            className="ux-mask-word"
                            style={
                                {
                                    "--ux-word-delay": `${Math.min(idx * staggerMs, 320)}ms`,
                                } as CSSProperties
                            }
                        >
                            {word}
                        </span>
                    </span>
                    {idx < words.length - 1 ? " " : null}
                </Fragment>
            ))}
        </span>
    );
}

/**
 * Number Count-Up (Typography #9 + UX: Slow in/out, Timing).
 * Animates numbers smoothly when they enter the viewport.
 */
export function CountUpNumber({
    value,
    durationMs = 650,
    decimals = 0,
    prefix = "",
    suffix = "",
    format = "number",
    className = "",
}: {
    value: number;
    durationMs?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    format?: "number" | "currency-idr";
    className?: string;
}) {
    const target = Number.isFinite(value) ? value : 0;
    const [displayValue, setDisplayValue] = useState<number>(target);
    const ref = useRef<HTMLSpanElement | null>(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        if (typeof window === "undefined") {
            setDisplayValue(target);
            return;
        }

        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        if (reduced || target === 0 || hasAnimated.current) {
            setDisplayValue(target);
            return;
        }

        const node = ref.current;
        if (!node) {
            setDisplayValue(target);
            return;
        }

        let rafId = 0;

        const startAnimation = () => {
            if (hasAnimated.current) return;
            hasAnimated.current = true;
            const start = performance.now();

            const tick = (now: number) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / durationMs, 1);
                // Ease-out cubic (Slow in, slow out)
                const eased = 1 - Math.pow(1 - progress, 3);
                setDisplayValue(target * eased);

                if (progress < 1) {
                    rafId = window.requestAnimationFrame(tick);
                } else {
                    setDisplayValue(target);
                }
            };

            rafId = window.requestAnimationFrame(tick);
        };

        if (typeof IntersectionObserver === "undefined") {
            startAnimation();
            return () => window.cancelAnimationFrame(rafId);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    startAnimation();
                    observer.disconnect();
                }
            },
            { threshold: 0.2 },
        );

        observer.observe(node);

        return () => {
            observer.disconnect();
            window.cancelAnimationFrame(rafId);
        };
    }, [target, durationMs]);

    const formatted =
        format === "currency-idr"
            ? new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  maximumFractionDigits: 0,
              }).format(Math.round(displayValue))
            : decimals > 0
              ? displayValue.toFixed(decimals)
              : new Intl.NumberFormat("id-ID", {
                    maximumFractionDigits: 0,
                }).format(Math.round(displayValue));

    return (
        <span ref={ref} className={`tabular-nums ${className}`.trim()}>
            {prefix}
            {formatted}
            {suffix}
        </span>
    );
}

/**
 * Marker Highlight (Typography #8).
 * Sweeps a subtle earthy highlight behind key text when visible.
 */
export function MarkerHighlight({
    children,
    className = "",
}: {
    children: ReactNode;
    className?: string;
}) {
    const ref = useRef<HTMLSpanElement | null>(null);
    const [active, setActive] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node || typeof IntersectionObserver === "undefined") {
            setActive(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setActive(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.35 },
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <span
            ref={ref}
            className={`ux-marker-highlight ${active ? "ux-marker-highlight--active" : ""} ${className}`.trim()}
        >
            {children}
        </span>
    );
}

/**
 * Hold-to-Confirm Button (Motion UI #7 + UX: Anticipation, Interruptible motion).
 * Prevents accidental destructive actions by requiring a brief press-and-hold.
 */
export function HoldToConfirmButton({
    label,
    holdingLabel = "Tahan...",
    processingLabel = "Memproses...",
    holdMs = 950,
    disabled = false,
    processing = false,
    onConfirm,
    className = "",
}: {
    label: string;
    holdingLabel?: string;
    processingLabel?: string;
    holdMs?: number;
    disabled?: boolean;
    processing?: boolean;
    onConfirm: () => void;
    className?: string;
}) {
    const [holding, setHolding] = useState(false);
    const timerRef = useRef<number | null>(null);
    const confirmedRef = useRef(false);

    const cancelHold = () => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        setHolding(false);
    };

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const startHold = () => {
        if (disabled || processing) return;
        confirmedRef.current = false;
        setHolding(true);
        timerRef.current = window.setTimeout(() => {
            confirmedRef.current = true;
            setHolding(false);
            timerRef.current = null;
            onConfirm();
        }, holdMs);
    };

    return (
        <button
            type="button"
            disabled={disabled || processing}
            onPointerDown={startHold}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onPointerCancel={cancelHold}
            onKeyDown={(event) => {
                if (
                    (event.key === "Enter" || event.key === " ") &&
                    !event.repeat
                ) {
                    event.preventDefault();
                    startHold();
                }
            }}
            onKeyUp={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    cancelHold();
                }
            }}
            aria-label={`${label} (tahan tombol untuk konfirmasi)`}
            className={`ux-hold-btn ${holding ? "ux-hold-btn--holding" : ""} ${className}`.trim()}
            style={{ "--ux-hold-duration": `${holdMs}ms` } as CSSProperties}
        >
            <span className="ux-hold-btn__fill" aria-hidden="true" />
            <span className="ux-hold-btn__label">
                {processing ? processingLabel : holding ? holdingLabel : label}
            </span>
        </button>
    );
}

/**
 * Subtle Particle Feedback (Motion UI #9 + UX: Peak-end rule).
 * Plays a single, grounded earthy confetti-dot burst on key completion moments.
 */
const PARTICLES: { tx: string; ty: string; delay: string; tone: string }[] = [
    { tx: "-44px", ty: "-34px", delay: "0ms", tone: "accent" },
    { tx: "-22px", ty: "-48px", delay: "30ms", tone: "warm" },
    { tx: "0px", ty: "-54px", delay: "15ms", tone: "sage" },
    { tx: "24px", ty: "-46px", delay: "40ms", tone: "accent" },
    { tx: "46px", ty: "-32px", delay: "20ms", tone: "warm" },
    { tx: "-52px", ty: "-8px", delay: "50ms", tone: "sage" },
    { tx: "52px", ty: "-10px", delay: "35ms", tone: "accent" },
    { tx: "-32px", ty: "22px", delay: "60ms", tone: "warm" },
    { tx: "32px", ty: "24px", delay: "45ms", tone: "sage" },
];

export function ParticleBurst({ active }: { active: boolean }) {
    const [visible, setVisible] = useState(active);

    useEffect(() => {
        if (!active) {
            setVisible(false);
            return;
        }

        setVisible(true);
        const timer = window.setTimeout(() => setVisible(false), 1100);
        return () => window.clearTimeout(timer);
    }, [active]);

    if (!visible) return null;

    return (
        <span className="ux-particle-burst" aria-hidden="true">
            {PARTICLES.map((p, idx) => (
                <span
                    key={idx}
                    className={`ux-particle ux-particle--${p.tone}`}
                    style={
                        {
                            "--tx": p.tx,
                            "--ty": p.ty,
                            "--delay": p.delay,
                        } as CSSProperties
                    }
                />
            ))}
        </span>
    );
}
