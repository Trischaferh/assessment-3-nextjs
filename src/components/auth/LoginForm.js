
"use client";

import { useState } from "react";
import "./Login.css";

export default function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();

            if (!response.ok) {
                setError(result.message);
                return;
            }

            sessionStorage.setItem("workspace_authenticated", "true");
            window.location.href = "/";

        } catch (error) {
            setError("Unable to connect. Please try again shortly.");
        } finally {
            setIsLoading(false);
        }
    }


    return (
        <form onSubmit={handleSubmit}>

            {/* Error message */}
            {error && (
                <div className="login-error" role="alert">
                    {error}
                </div>
            )}

            {/* Email */}
            <div className="mb-3">
                <label htmlFor="email" className="form-label">
                    Email address
                </label>

                <input
                    type="email"
                    id="email"
                    className="form-control"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                />
            </div>

            {/* Password */}
            <div className="mb-4">
                <label htmlFor="password" className="form-label">
                    Password
                </label>

                <input
                    type="password"
                    id="password"
                    className="form-control"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                />
            </div>

            {/* Submit */}
            <button
                type="submit"
                className="login-button"
                disabled={isLoading}
            >
                {isLoading ? "Signing in..." : "Sign In"}
            </button>

        </form>
    );

}
