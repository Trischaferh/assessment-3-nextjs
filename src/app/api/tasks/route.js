import { NextResponse } from "next/server";
import authenticatedRequest from "../../../lib/authenticatedApi";

export async function GET() {
    try {
        const response = await authenticatedRequest("/tasks");

        return NextResponse.json(response.data, {
            headers: {
                "Cache-Control": "no-store, max-age=0"
            }
        });
    } catch (error) {
        console.error("Error fetching tasks:", error);

        return NextResponse.json(
            { message: "Unable to fetch tasks." },
            { status: error.response?.status || 500 }
        );
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const description = typeof body?.description === "string"
            ? body.description.trim()
            : "";
        const projectId = body?.project_id;
        const dueDate = typeof body?.due_date === "string" ? body.due_date.trim() : "";

        if (!name) {
            return NextResponse.json(
                { message: "Task name is required." },
                { status: 400 }
            );
        }

        if (projectId == null || !String(projectId).trim()) {
            return NextResponse.json(
                { message: "A project is required." },
                { status: 400 }
            );
        }

        const data = {
            name,
            description,
            project_id: projectId,
            status: "todo"
        };

        if (dueDate) {
            data.due_date = dueDate;
        }

        const response = await authenticatedRequest("/tasks", {
            method: "post",
            data
        });

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Task created." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error creating task:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to create task."
            },
            { status: error.response?.status || 500 }
        );
    }
}
