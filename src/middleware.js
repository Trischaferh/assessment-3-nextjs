import { NextResponse } from "next/server";

export function middleware(request) {
    // Check whether an authentication cookie exists
    const token = request.cookies.get("workspace_token");

    // Redirect users who are not signed in to the login page
    if (!token) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // Allow signed-in users to continue
    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/projects/:path*",
        "/tasks/:path*",
        "/people/:path*",
        "/library/:path*",
        "/about/:path*"
    ]
};