import { NextResponse } from "next/server";

export function middleware(request) {
    const token = request.cookies.get("workspace_token");
    const pathname = request.nextUrl.pathname;

    // Handle the login page separately
    if (pathname === "/login") {
        if (token) {
            return NextResponse.redirect(new URL("/", request.url));
        }

        return NextResponse.next();
    }

    // Redirect visitors without a token to the login page
    if (!token) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // Allow authenticated visitors to continue
    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/login",
        "/projects/:path*",
        "/tasks/:path*",
        "/people/:path*",
        "/library/:path*",
        "/about/:path*"
    ]
};