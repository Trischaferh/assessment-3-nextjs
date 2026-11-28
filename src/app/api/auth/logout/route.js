import { NextResponse } from "next/server";

export async function POST() {

    // Create the response
    const response = NextResponse.json({
        message: "Logged out successfully"
    });

    // Clear the authentication cookie
    response.cookies.set("workspace_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0
    });

    return response;
}