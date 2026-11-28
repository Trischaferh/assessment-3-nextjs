import { NextResponse } from "next/server";

export function middleware(request) {
    const token = request.cookies.get("workspace_token");

    // Redirect signed-in users away from the login page
    if (request.nextUrl.pathname === "/login" && token) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // Redirect visitors without a token to the login page
    if (!token) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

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