import { usePage } from "@inertiajs/react";

export type UserRole = "ADMIN_BG" | "ADMIN_SYSTEM" | "PENYELENGGARA" | "USER";

export type AuthUser = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    avatar_url?: string | null;
    staff_roles?: string[];
    pending_invitations_count?: number;
};

type SharedProps = {
    auth: { user: AuthUser | null };
    flash: { success?: string | null; error?: string | null };
};

export function useSharedProps() {
    const { auth, flash } = usePage<SharedProps>().props;
    const staffRoles = auth.user?.staff_roles ?? [];
    const isAdmin =
        auth.user?.role === "ADMIN_BG" ||
        auth.user?.role === "ADMIN_SYSTEM";
    const isOrganizer = auth.user?.role === "PENYELENGGARA";
    const hasStaffAccess = isAdmin || isOrganizer || staffRoles.length > 0;

    return {
        user: auth.user,
        isAdmin,
        isOrganizer,
        staffRoles,
        hasStaffAccess,
        pendingInvitationsCount: auth.user?.pending_invitations_count ?? 0,
        flash,
    };
}
