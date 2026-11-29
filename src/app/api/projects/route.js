import { NextResponse } from "next/server";
import authenticatedRequest from "../../../lib/authenticatedApi";

/* =========================
   Get All Projects
========================= */

export async function GET() {
    try {
        const response = await authenticatedRequest("/projects");

        return NextResponse.json(response.data);

    } catch (error) {
        console.error("Error fetching projects:", error);

        return NextResponse.json(
            { message: "Unable to fetch projects." },
            { status: error.response?.status || 500 }
        );
    }
}