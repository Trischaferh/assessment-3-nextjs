import { NextResponse } from "next/server";
import authenticatedRequest from "../../../lib/authenticatedApi";

/* =========================
   Get All Users
========================= */

export async function GET() {
    try {
        const response = await authenticatedRequest("/users");

        return NextResponse.json(response.data);

    } catch (error) {
        console.error("Error fetching users:", error);

        return NextResponse.json(
            { message: "Unable to fetch users." },
            { status: error.response?.status || 500 }
        );
    }
}