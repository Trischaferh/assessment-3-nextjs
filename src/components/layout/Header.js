
import Link from "next/link";
import "./Header.css";

export default function Header() {
    return (
        <header>
            <div className="container d-flex align-items-center justify-content-between header-container">

                {/* Branding */}
                <div className="header-brand">
                    <div className="brand-logo">
                        {/* Logo placeholder */}
                    </div>

                    <div className="brand-text">
                        <h1>MyJamJar</h1>
                        <small>Created by [Your Name]</small>
                    </div>
                </div>

                {/* Main Navigation */}
                <nav className="header-nav d-none d-md-block">
                    <ul>
                        <li><Link href="/">Dashboard</Link></li>
                        <li><Link href="/projects">Projects</Link></li>
                        <li><Link href="/tasks">Tasks</Link></li>
                        <li><Link href="/people">People</Link></li>
                        <li><Link href="/library">Library</Link></li>
                        <li><Link href="/about">About</Link></li>
                    </ul>
                </nav>

                {/* Account Actions */}
                <div className="header-account d-flex align-items-center gap-3">

                    <Link href="/signin" className="signin-button">
                        Sign In
                    </Link>

                    {/* Account Icon */}
                    <Link
                        href="/account"
                        className="account-icon d-none d-md-flex"
                        aria-label="My account"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="8" r="4" />
                            <path d="M5 21a7 7 0 0 1 14 0" />
                        </svg>
                    </Link>

                    {/* Mobile Menu Button */}
                    <button
                        className="hamburger-button d-md-none"
                        aria-label="Open navigation menu"
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                </div>
            </div>
        </header>
    );
}
