import { NextResponse } from "next/server";
import authenticatedRequest from "../../../../lib/authenticatedApi";

export async function PUT(request, { params }) {
    try {
        const body = await request.json();
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const description = typeof body?.description === "string"
            ? body.description.trim()
            : "";

        if (!name) {
            return NextResponse.json(
                { message: "Project name is required." },
                { status: 400 }
            );
        }

        const response = await authenticatedRequest(
            `/projects/${encodeURIComponent(params.id)}`,
            {
                method: "put",
                data: { name, description }
            }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Project updated." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error updating project:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to update project."
            },
            { status: error.response?.status || 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    try {
        const response = await authenticatedRequest(
            `/projects/${encodeURIComponent(params.id)}`,
            { method: "delete" }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Project deleted." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error deleting project:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to delete project."
            },
            { status: error.response?.status || 500 }
        );
    }
}
