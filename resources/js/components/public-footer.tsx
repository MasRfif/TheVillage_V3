import { Link } from "@inertiajs/react";
import { Trees } from "lucide-react";

const linkGroups = [
    {
        title: "Jelajahi",
        links: [
            { href: "/home", label: "Beranda" },
            { href: "/events", label: "Acara" },
            { href: "/map", label: "Peta lokasi" },
        ],
    },
    {
        title: "Akun",
        links: [
            { href: "/login", label: "Masuk" },
            { href: "/role", label: "Buat akun" },
        ],
    },
    {
        title: "Platform",
        links: [
            { href: "/faq", label: "Pertanyaan umum" },
            { href: "/role", label: "Jadi penyelenggara" },
        ],
    },
];

export default function PublicFooter() {
    return (
        <footer className="public-footer">
            <div className="public-footer__main">
                <div className="public-footer__identity">
                    <Link href="/home" className="public-footer__brand">
                        <Trees aria-hidden="true" />
                        <span>The Village</span>
                    </Link>
                    <p>
                        Jembatan informasi acara desa. Satu desa, ribuan
                        cerita.
                    </p>
                </div>

                {linkGroups.map((group) => (
                    <nav
                        key={group.title}
                        aria-label={group.title}
                        className="public-footer__group"
                    >
                        <h2>{group.title}</h2>
                        {group.links.map((link) => (
                            <Link key={link.href + link.label} href={link.href}>
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                ))}
            </div>
            <div className="public-footer__bottom">
                <span>The Village</span>
                <span>© {new Date().getFullYear()} The Village</span>
            </div>
        </footer>
    );
}
