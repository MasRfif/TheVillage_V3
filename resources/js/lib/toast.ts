export type ToastType = "success" | "error" | "info" | "warning";

export type ToastItem = {
    id: string;
    type: ToastType;
    title: string;
    message: string;
    duration: number;
    closing?: boolean;
};

type ToastListener = (items: ToastItem[]) => void;

const DEFAULT_TITLES: Record<ToastType, string> = {
    success: "Berhasil",
    error: "Terjadi Kendala",
    info: "Informasi",
    warning: "Perhatian",
};

const DEFAULT_DURATIONS: Record<ToastType, number> = {
    success: 4600,
    info: 4600,
    warning: 5500,
    error: 6200,
};

let items: ToastItem[] = [];
const listeners = new Set<ToastListener>();
let lastSignature = "";
let lastTimestamp = 0;

function emit() {
    const snapshot = [...items];
    listeners.forEach((listener) => listener(snapshot));
}

function push(type: ToastType, message: string, title?: string, duration?: number): string | null {
    const clean = message.trim();
    if (!clean) {
        return null;
    }

    const now = Date.now();
    const signature = `${type}::${clean}`;

    // Cegah duplikasi toast identik dalam rentang singkat (mis. React StrictMode double-effect).
    if (signature === lastSignature && now - lastTimestamp < 700) {
        return null;
    }

    lastSignature = signature;
    lastTimestamp = now;

    const id = `${now}-${Math.random().toString(36).slice(2, 8)}`;
    const nextItem: ToastItem = {
        id,
        type,
        title: title ?? DEFAULT_TITLES[type],
        message: clean,
        duration: duration ?? DEFAULT_DURATIONS[type],
    };

    // Pertahankan maksimal 4 toast aktif agar layar tetap rapi.
    items = [nextItem, ...items].slice(0, 4);
    emit();

    return id;
}

function dismiss(id: string) {
    const target = items.find((item) => item.id === id);
    if (!target || target.closing) {
        return;
    }

    items = items.map((item) =>
        item.id === id ? { ...item, closing: true } : item,
    );
    emit();

    window.setTimeout(() => {
        items = items.filter((item) => item.id !== id);
        emit();
    }, 220);
}

export function subscribeToasts(listener: ToastListener): () => void {
    listeners.add(listener);
    listener([...items]);

    return () => {
        listeners.delete(listener);
    };
}

export const toast = {
    success: (message: string, title?: string, duration?: number) =>
        push("success", message, title, duration),
    error: (message: string, title?: string, duration?: number) =>
        push("error", message, title, duration),
    info: (message: string, title?: string, duration?: number) =>
        push("info", message, title, duration),
    warning: (message: string, title?: string, duration?: number) =>
        push("warning", message, title, duration),
    dismiss,
};
