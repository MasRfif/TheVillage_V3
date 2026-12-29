import "../css/app.css";
import "../css/motion-and-toast.css";

import { createInertiaApp, type ResolvedComponent } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ToastHost from "@/components/toast-host";

type PageModule = { default: ResolvedComponent };

const appName = import.meta.env.VITE_APP_NAME || "The Village";

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => {
        const pages = import.meta.glob<PageModule>([
            "./pages/**/*.tsx",
            "../../Modules/*/resources/js/pages/**/*.tsx",
        ]);

        if (name.includes("::")) {
            const [module, page] = name.split("::");

            return resolvePageComponent<PageModule>(
                `../../Modules/${module}/resources/js/pages/${page}.tsx`,
                pages,
            ).then(({ default: component }) => component);
        }

        return resolvePageComponent<PageModule>(`./pages/${name}.tsx`, pages).then(
            ({ default: component }) => component,
        );
    },
    setup({ el, App, props }) {
        if (!el) {
            throw new Error("Inertia mount element was not found.");
        }

        const initialFlash = (
            props.initialPage?.props as
                | { flash?: { success?: string | null; error?: string | null } }
                | undefined
        )?.flash;

        const root = createRoot(el);

        root.render(
            <StrictMode>
                <App {...props} />
                <ToastHost initialFlash={initialFlash} />
            </StrictMode>,
        );
    },
    progress: {
        delay: 120,
        color: "#C85C00",
        includeCSS: true,
        showSpinner: false,
    },
});
