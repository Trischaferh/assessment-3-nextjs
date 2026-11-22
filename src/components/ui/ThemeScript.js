export default function ThemeScript() {
    return (
        <script
            dangerouslySetInnerHTML={{
                __html: `
                    (function () {
                        try {
                            const savedTheme = localStorage.getItem("theme");

                            if (savedTheme === "dark" || savedTheme === "light") {
                                document.documentElement.setAttribute("data-theme", savedTheme);
                            }
                        } catch (error) {}
                    })();
                `,
            }}
        />
    );
}