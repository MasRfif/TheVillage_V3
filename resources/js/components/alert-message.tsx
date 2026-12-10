import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect } from "react";

type AlertMessageProps = {
    type: "success" | "error";
    message?: string | null;
    onClose?: () => void;
};

export function AlertMessage({ type, message, onClose }: AlertMessageProps) {
    useEffect(() => {
        if (!message || type !== "success" || !onClose) {
            return;
        }

        const timer = setTimeout(onClose, 4500);
        return () => clearTimeout(timer);
    }, [message, type, onClose]);

    if (!message) {
        return null;
    }

    const Icon = type === "success" ? CircleCheck : CircleAlert;
    const color =
        type === "success"
            ? "border-accent/35 bg-accent/10 text-text"
            : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300";

    return (
        <div
            role="alert"
            className={`village-inline-reveal flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${color}`}
        >
            <Icon
                className={`mt-0.5 size-4 shrink-0 ${type === "success" ? "text-accent" : ""}`}
            />
            <p className="flex-1 font-medium">{message}</p>
            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    className="opacity-70 transition hover:opacity-100 active:scale-90"
                    aria-label="Tutup"
                >
                    <X className="size-4" />
                </button>
            )}
        </div>
    );
}

/**
 * Seluruh flash message dari server kini ditampilkan secara seragam oleh ToastHost global di app.tsx.
 * Ekspor tetap dipertahankan agar kompatibel dengan semua modul HMVC.
 */
export function FlashMessage() {
    return null;
}
