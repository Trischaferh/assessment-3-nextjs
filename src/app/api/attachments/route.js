
import { NextResponse } from "next/server";
import authenticatedRequest from "../../../lib/authenticatedApi";

/* =========================
   Get All Attachments
========================= */

export async function GET() {
    try {
        const response = await authenticatedRequest("/attachments");

        return NextResponse.json(response.data);

    } catch (error) {
        console.error("Error fetching attachments:", error);

        return NextResponse.json(
            { message: "Unable to fetch attachments." },
            { status: error.response?.status || 500 }
        );
    }
}
