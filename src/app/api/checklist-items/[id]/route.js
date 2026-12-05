import { NextResponse } from "next/server";
import authenticatedRequest from "../../../../lib/authenticatedApi";

export async function GET(request, { params }) {
    try {
        const response = await authenticatedRequest(
            `/checklist-items/${encodeURIComponent(params.id)}`
        );

        return NextResponse.json(response.data, {
            headers: {
                "Cache-Control": "no-store, max-age=0"
            }
        });
    } catch (error) {
        console.error("Error fetching checklist item:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to fetch checklist item."
            },
            { status: error.response?.status || 500 }
        );
    }
}

export async function PUT(request, { params }) {
    try {
        const body = await request.json();
        const label = typeof body?.label === "string" ? body.label.trim() : "";

        if (body?.task_id == null || !String(body.task_id).trim()) {
            return NextResponse.json(
                { message: "A task is required for the checklist item." },
                { status: 400 }
            );
        }

        if (!label) {
            return NextResponse.json(
                { message: "Checklist item label is required." },
                { status: 400 }
            );
        }

        if (typeof body.completed !== "boolean") {
            return NextResponse.json(
                { message: "Checklist item completion must be true or false." },
                { status: 400 }
            );
        }

        const response = await authenticatedRequest(
            `/checklist-items/${encodeURIComponent(params.id)}`,
            {
                method: "put",
                data: {
                    task_id: body.task_id,
                    label,
                    completed: body.completed
                }
            }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Checklist item updated." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error updating checklist item:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to update checklist item."
            },
            { status: error.response?.status || 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    try {
        const response = await authenticatedRequest(
            `/checklist-items/${encodeURIComponent(params.id)}`,
            { method: "delete" }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Checklist item deleted." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error deleting checklist item:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to delete checklist item."
            },
            { status: error.response?.status || 500 }
        );
    }
}
