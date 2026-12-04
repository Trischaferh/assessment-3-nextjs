
"use client";

import { useEffect, useState } from "react";
import "./ThemeToggle.css";

export default function ThemeToggle() {
    const [theme, setTheme] = useState("light");

    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");

        if (savedTheme === "dark" || savedTheme === "light") {
            setTheme(savedTheme);
        }
    }, []);

    function toggleTheme() {
        const newTheme = theme === "light" ? "dark" : "light";

        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);
        document.documentElement.setAttribute("data-theme", newTheme);
    }

    return (
        <div className="theme-toggle-container">
            <span id="theme-toggle-label">Theme</span>

            <button
                type="button"
                className="theme-toggle"
                role="switch"
                aria-checked={theme === "dark"}
                aria-labelledby="theme-toggle-label"
                onClick={toggleTheme}
            >
                <span className="theme-toggle-track">
                    <span className="theme-toggle-thumb"></span>
                </span>
            </button>
        </div>
    );
}
