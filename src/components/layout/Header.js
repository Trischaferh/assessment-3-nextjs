
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import ThemeToggle from "../ui/ThemeToggle";
import "./Header.css";

export default function Header({ isAuthenticated }) {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [sessionAuthenticated, setSessionAuthenticated] = useState(isAuthenticated);

    async function handleLogout() {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (response.ok) {
                sessionStorage.setItem("workspace_authenticated", "false");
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

    useEffect(() => {
        const sessionValue = isAuthenticated ? "true" : "false";

        if (sessionStorage.getItem("workspace_authenticated") !== sessionValue) {
            sessionStorage.setItem("workspace_authenticated", sessionValue);
        }

        setSessionAuthenticated(
            sessionStorage.getItem("workspace_authenticated") === "true"
        );
    }, [isAuthenticated]);

    return sessionAuthenticated ? (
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
                                Dashboard by Tristan Hogan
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

                    <button
                        type="button"
                        className="signin-button"
                        onClick={handleLogout}
                    >
                        Sign Out
                    </button>

                </div>
            </div>
        </header>
    ) : null;
}
