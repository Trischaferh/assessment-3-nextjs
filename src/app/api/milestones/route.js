import { NextResponse } from "next/server";
import authenticatedRequest from "../../../lib/authenticatedApi";

export async function GET(request) {
    try {
        const projectId = new URL(request.url).searchParams.get("project_id");
        const endpoint = projectId
            ? `/milestones/projects/${encodeURIComponent(projectId)}`
            : "/milestones";
        const response = await authenticatedRequest(endpoint);

        return NextResponse.json(response.data, {
            headers: {
                "Cache-Control": "no-store, max-age=0"
            }
        });
    } catch (error) {
        console.error("Error fetching milestones:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to fetch milestones."
            },
            { status: error.response?.status || 500 }
        );
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const projectId = typeof body?.project_id === "string"
            ? body.project_id.trim()
            : "";
        const workspaceId = typeof body?.workspace_id === "string"
            ? body.workspace_id.trim()
            : "";
        const title = typeof body?.title === "string" ? body.title.trim() : "";
        const description = typeof body?.description === "string"
            ? body.description.trim()
            : "";
        const dueDate = typeof body?.due_date === "string"
            ? body.due_date.trim()
            : "";

        if (!title) {
            return NextResponse.json(
                { message: "Milestone title is required." },
                { status: 400 }
            );
        }

        if (!projectId || !workspaceId) {
            return NextResponse.json(
                { message: "A project and workspace are required." },
                { status: 400 }
            );
        }

        const data = {
            project_id: projectId,
            workspace_id: workspaceId,
            title,
            description,
            completed_at: null
        };

        if (dueDate) {
            data.due_date = dueDate;
        }

        const response = await authenticatedRequest("/milestones", {
            method: "post",
            data
        });

        if (response.status === 204) {
            return new NextResponse(null, { status: 204 });
        }

        return NextResponse.json(response.data ?? { message: "Milestone creation accepted." }, {
            status: response.status
        });
    } catch (error) {
        console.error("Error creating milestone:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to create milestone."
            },
            { status: error.response?.status || 500 }
        );
    }
}
