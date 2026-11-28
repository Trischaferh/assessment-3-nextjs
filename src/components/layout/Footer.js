
"use client";

import { useEffect, useState } from "react";
import "./Footer.css";

export default function Footer() {
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        const updateTime = () => {
            setCurrentTime(
                new Date().toLocaleTimeString("en-AU", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false
                })
            );
        };

        updateTime();

        const timer = setInterval(updateTime, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <footer className="app-footer">
            <div className="container footer-container">
                <div className="footer-brand">
                    <span>MyJamJar</span>
                </div>

                <p className="footer-time">
                    The current time is{" "}
                    <time>{currentTime}</time>
                </p>
            </div>
        </footer>
    );
}
