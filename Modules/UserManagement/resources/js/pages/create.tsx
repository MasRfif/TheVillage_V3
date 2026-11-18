import { Head, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import VillageLayout from "@/layouts/village-layout";
import { UserForm } from "../components/user-form";
import type { UserFormData } from "../components/user-form";

type CreateProps = {
    roles: { value: string; label: string }[];
};

const breadcrumbs = [
    { title: "Kelola User", href: "/admin/users" },
    { title: "Tambah User", href: "/admin/users/create" },
];

export default function Create({ roles }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm<UserFormData>({
        name: "",
        email: "",
        role: "user",
        password: "",
        password_confirmation: "",
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post("/admin/users");
    };

    return (
        <VillageLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah User" />
            <div className="space-y-4">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-[#1E3F2B]">
                        Tambah User Baru
                    </h1>
                    <p className="text-sm text-gray-600">
                        Isi data akun pengguna beserta role-nya.
                    </p>
                </div>
                <UserForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    roles={roles}
                    submitLabel="Simpan User"
                    setData={setData}
                    onSubmit={submit}
                />
            </div>
        </VillageLayout>
    );
}
