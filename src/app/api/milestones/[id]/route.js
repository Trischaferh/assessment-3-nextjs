import { NextResponse } from "next/server";
import authenticatedRequest from "../../../../lib/authenticatedApi";

export async function DELETE(request, { params }) {
    try {
        const response = await authenticatedRequest(
            `/milestones/${encodeURIComponent(params.id)}`,
            { method: "delete" }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Milestone deletion accepted." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error deleting milestone:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to delete milestone."
            },
            { status: error.response?.status || 500 }
        );
    }
}
