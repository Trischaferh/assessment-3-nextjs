
import { NextResponse } from "next/server";
import authenticatedRequest from "../../../../lib/authenticatedApi";

/* =========================
   Get Individual Attachment
========================= */

export async function GET(request, { params }) {
    try {
        const { id } = params;

        const response = await authenticatedRequest(`/attachments/${id}`);

        return NextResponse.json(response.data);

    } catch (error) {
        console.error("Error fetching attachment:", error);

        return NextResponse.json(
            { message: "Unable to fetch attachment." },
            { status: error.response?.status || 500 }
        );
    }
}
