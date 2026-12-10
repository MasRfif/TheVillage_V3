import { router } from "@inertiajs/react";
import { AlertTriangle, CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { subscribeToasts, toast, type ToastItem } from "@/lib/toast";

type FlashPayload = {
    success?: string | null;
    error?: string | null;
};

function ToastCard({ item }: { item: ToastItem }) {
    const [paused, setPaused] = useState(false);
    const remainingRef = useRef(item.duration);
    const startedAtRef = useRef(Date.now());

    useEffect(() => {
        if (item.closing || paused) {
            return;
        }

        startedAtRef.current = Date.now();
        const timer = window.setTimeout(() => {
            toast.dismiss(item.id);
        }, remainingRef.current);

        return () => {
            window.clearTimeout(timer);
            const elapsed = Date.now() - startedAtRef.current;
            remainingRef.current = Math.max(250, remainingRef.current - elapsed);
        };
    }, [item.id, item.closing, paused]);

    const Icon =
        item.type === "success"
            ? CheckCircle2
            : item.type === "error"
              ? CircleAlert
              : item.type === "warning"
                ? AlertTriangle
                : Info;

    return (
        <div
            role={item.type === "error" ? "alert" : "status"}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className={`village-toast village-toast--${item.type} ${
                item.closing ? "village-toast--closing" : ""
            }`}
        >
            <span className="village-toast__icon" aria-hidden="true">
                <Icon className="size-4" />
            </span>

            <div className="village-toast__body">
                <p className="village-toast__title">{item.title}</p>
                <p className="village-toast__message">{item.message}</p>
            </div>

            <button
                type="button"
                onClick={() => toast.dismiss(item.id)}
                className="village-toast__close"
                aria-label="Tutup notifikasi"
            >
                <X className="size-4" />
            </button>

            <span
                className="village-toast__progress"
                aria-hidden="true"
                style={{
                    animationDuration: `${item.duration}ms`,
                    animationPlayState: paused ? "paused" : "running",
                }}
            />
        </div>
    );
}

export default function ToastHost({
    initialFlash,
}: {
    initialFlash?: FlashPayload | null;
}) {
    const [items, setItems] = useState<ToastItem[]>([]);

    useEffect(() => subscribeToasts(setItems), []);

    useEffect(() => {
        if (initialFlash?.success) {
            toast.success(initialFlash.success);
        }
        if (initialFlash?.error) {
            toast.error(initialFlash.error);
        }

        const unsubscribe = router.on("success", (event) => {
            const pageProps = event.detail.page.props as {
                flash?: FlashPayload | null;
            };

            if (pageProps?.flash?.success) {
                toast.success(pageProps.flash.success);
            }
            if (pageProps?.flash?.error) {
                toast.error(pageProps.flash.error);
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);

    if (items.length === 0) {
        return null;
    }

    return (
        <div
            className="village-toast-stack"
            aria-live="polite"
            aria-label="Notifikasi aplikasi"
        >
            {items.map((item) => (
                <ToastCard key={item.id} item={item} />
            ))}
        </div>
    );
}
