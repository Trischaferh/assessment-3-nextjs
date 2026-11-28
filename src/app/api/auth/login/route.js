import { NextResponse } from "next/server";
import api from "../../../../lib/api";

export async function POST(request) {
    try {
        // Read the login details submitted by the user
        const { email, password } = await request.json();
        if (!email || !password) {
            return NextResponse.json(
                { message: "Please enter both your email and password." },
                { status: 400 }
            );
        }

        // Send the credentials to JamJar
        const response = await api.post("/auth/login", {
            email,
            password,
            workspace_type: "project_management"
        });

        // Get the authentication token
        const { token, type } = response.data;
        if (!token || type !== "Bearer") {
            return NextResponse.json(
                { message: "We couldn't complete sign-in. Please try again." },
                { status: 502 }
            );
        }

        // Create the response
        const nextResponse = NextResponse.json({
            message: "Login successful"
        });

        // Store the token in a secure HttpOnly cookie
        nextResponse.cookies.set("workspace_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 8
        });

        return nextResponse;

    } catch (error) {
        // Log technical details for the developer
        console.error(
            "Login failed:",
            error.response?.data || error.message
        );

        // Handle incorrect credentials
        if (error.response?.status === 401) {
            return NextResponse.json(
                { message: "Your email or password is incorrect." },
                { status: 401 }
            );
        }

        // Handle connection problems
        if (!error.response) {
            return NextResponse.json(
                { message: "Unable to connect. Please try again shortly." },
                { status: 503 }
            );
        }

        // Handle unexpected errors
        return NextResponse.json(
            { message: "Something went wrong. Please try again later." },
            { status: 500 }
        );
    }

}