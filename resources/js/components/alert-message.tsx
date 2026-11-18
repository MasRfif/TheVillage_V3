import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSharedProps } from "@/hooks/use-shared-props";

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

        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [message, type]);

    if (!message) {
        return null;
    }

    const Icon = type === "success" ? CircleCheck : CircleAlert;
    const color =
        type === "success"
            ? "border-[#2E5A44]/30 bg-[#EBF3EE] text-[#1E3F2B]"
            : "border-red-300 bg-red-50 text-red-800";

    return (
        <div
            role="alert"
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${color}`}
        >
            <Icon className="mt-0.5 size-4 shrink-0" />
            <p className="flex-1 font-medium">{message}</p>
            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    className="opacity-70 hover:opacity-100"
                    aria-label="Tutup"
                >
                    <X className="size-4" />
                </button>
            )}
        </div>
    );
}

export function FlashMessage() {
    const { flash } = useSharedProps();
    const [success, setSuccess] = useState(flash.success);
    const [error, setError] = useState(flash.error);

    useEffect(() => {
        setSuccess(flash.success);
        setError(flash.error);
    }, [flash]);

    return (
        <>
            <AlertMessage
                type="success"
                message={success}
                onClose={() => setSuccess(null)}
            />
            <AlertMessage
                type="error"
                message={error}
                onClose={() => setError(null)}
            />
        </>
    );
}
