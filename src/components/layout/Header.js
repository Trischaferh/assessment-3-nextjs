
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import ThemeToggle from "../ui/ThemeToggle";
import "./Header.css";

export default function Header({ isAuthenticated }) {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    async function handleLogout() {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (response.ok) {
                window.location.href = "/login";
            }
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    const navLinks = [
        { label: "Dashboard", href: "/" },
        { label: "Projects", href: "/projects" },
        { label: "Tasks", href: "/tasks" },
        { label: "People", href: "/people" },
        { label: "Library", href: "/library" },
        { label: "About", href: "/about" }
    ];

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    return (
        <header className="site-header">
            <div className="container header-container">

                {/* Top Row: Branding and Theme Toggle */}
                <div className="header-top-row">

                    <Link href="/" className="header-brand">
                        <span className="brand-logo" aria-hidden="true">
                            MJ
                        </span>

                        <span className="brand-text">
                            <span className="brand-name">MyJamJar</span>
                            <span className="brand-credit">
                                Created by [Your Name]
                            </span>
                        </span>
                    </Link>

                    <ThemeToggle />

                </div>

                {/* Bottom Row: Navigation and Sign In */}
                <div className="header-bottom-row">

                    <button
                        type="button"
                        className="hamburger-button"
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                        aria-controls="main-navigation"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                    <nav
                        id="main-navigation"
                        className={`header-nav ${menuOpen ? "is-open" : ""}`}
                        aria-label="Main navigation"
                    >
                        <ul>
                            {navLinks.map((link) => {
                                const isActive = link.href === "/"
                                    ? pathname === "/"
                                    : pathname.startsWith(link.href);

                                return (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className={isActive ? "active" : ""}
                                            aria-current={isActive ? "page" : undefined}
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {isAuthenticated ? (
                        <button
                            type="button"
                            className="signin-button"
                            onClick={handleLogout}
                        >
                            Sign Out
                        </button>
                    ) : (
                        <Link href="/login" className="signin-button">
                            Sign In
                        </Link>
                    )}

                </div>
            </div>
        </header>
    );
}
