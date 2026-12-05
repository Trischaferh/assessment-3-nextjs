import { NextResponse } from "next/server";
import authenticatedRequest from "../../../../lib/authenticatedApi";

const taskStatuses = ["todo", "in_progress", "done"];

export async function GET(request, { params }) {
    try {
        const response = await authenticatedRequest(
            `/tasks/${encodeURIComponent(params.id)}`
        );

        return NextResponse.json(response.data, {
            headers: {
                "Cache-Control": "no-store, max-age=0"
            }
        });
    } catch (error) {
        console.error("Error fetching task:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to fetch task."
            },
            { status: error.response?.status || 500 }
        );
    }
}

export async function PUT(request, { params }) {
    try {
        const body = await request.json();
        const name = typeof body?.name === "string" ? body.name.trim() : "";

        if (!taskStatuses.includes(body?.status)) {
            return NextResponse.json(
                { message: "A valid task status is required." },
                { status: 400 }
            );
        }

        if (!name) {
            return NextResponse.json(
                { message: "Task name is required." },
                { status: 400 }
            );
        }

        const data = {
            name,
            description: typeof body.description === "string" ? body.description : "",
            project_id: body.project_id,
            assigned_to_id: body.assigned_to_id,
            due_date: body.due_date,
            status: body.status
        };

        const response = await authenticatedRequest(
            `/tasks/${encodeURIComponent(params.id)}`,
            {
                method: "put",
                data
            }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Task status updated." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error updating task status:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to update task status."
            },
            { status: error.response?.status || 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    try {
        const response = await authenticatedRequest(
            `/tasks/${encodeURIComponent(params.id)}`,
            { method: "delete" }
        );

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Task deleted." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error deleting task:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to delete task."
            },
            { status: error.response?.status || 500 }
        );
    }
}
