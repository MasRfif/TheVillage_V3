import { AlertTriangle } from "lucide-react";

type ConfirmDialogProps = {
    open: boolean;
    title?: string;
    description: string;
    confirmLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
    onOpenChange: (open: boolean) => void;
};

export function ConfirmDialog({
    open,
    title = "Konfirmasi Hapus Data",
    description,
    confirmLabel = "Ya, Hapus",
    processing = false,
    onConfirm,
    onOpenChange,
}: ConfirmDialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl border border-[#E2D9C8] bg-white p-6 shadow-xl">
                <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                        <AlertTriangle className="size-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-[#1E3F2B]">
                            {title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        disabled={processing}
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                        className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {processing ? "Menghapus..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
