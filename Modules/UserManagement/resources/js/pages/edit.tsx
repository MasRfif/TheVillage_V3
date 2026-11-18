import { Head, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import VillageLayout from "@/layouts/village-layout";
import { UserForm } from "../components/user-form";
import type { UserFormData } from "../components/user-form";

type EditProps = {
    user: { id: number; name: string; email: string; role: string };
    roles: { value: string; label: string }[];
};

export default function Edit({ user, roles }: EditProps) {
    const breadcrumbs = [
        { title: "Kelola User", href: "/admin/users" },
        { title: "Edit User", href: `/admin/users/${user.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm<UserFormData>({
        name: user.name,
        email: user.email,
        role: user.role,
        password: "",
        password_confirmation: "",
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(`/admin/users/${user.id}`);
    };

    return (
        <VillageLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit User" />
            <div className="space-y-4">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-[#1E3F2B]">
                        Edit User
                    </h1>
                    <p className="text-sm text-gray-600">
                        Perbarui data akun {user.name}.
                    </p>
                </div>
                <UserForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    roles={roles}
                    isEdit
                    submitLabel="Simpan Perubahan"
                    setData={setData}
                    onSubmit={submit}
                />
            </div>
        </VillageLayout>
    );
}
