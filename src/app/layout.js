
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

import Header from "../components/layout/Header";
import ThemeScript from "../components/ui/ThemeScript";
import { cookies } from "next/headers";

export const metadata = {
    title: "MyJamJar",
    description: "A project management dashboard."
};

export default function RootLayout({ children }) {
    const isAuthenticated = cookies().has("workspace_token");
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <ThemeScript />
            </head>

            <body>
                <Header isAuthenticated={isAuthenticated} />
                {children}
            </body>
        </html>
    );
}