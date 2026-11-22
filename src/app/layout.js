
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

import Header from "../components/layout/Header";
import ThemeScript from "../components/ui/ThemeScript";

export const metadata = {
    title: "MyJamJar",
    description: "A project management dashboard."
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <ThemeScript />
            </head>

            <body>
                <Header />
                {children}
            </body>
        </html>
    );
}