
import { NextResponse } from "next/server";
import authenticatedRequest from "../../../../../lib/authenticatedApi";

/* =========================
   Get Task Comments
========================= */

export async function GET(request, { params }) {
    try {
        const taskId = params.id;

        const response = await authenticatedRequest(
            `/comments/tasks/${taskId}`
        );

        return NextResponse.json(response.data, {
            headers: {
                "Cache-Control": "no-store, max-age=0"
            }
        });

    } catch (error) {
        console.error("Unable to retrieve task comments:", error);

        return NextResponse.json(
            { message: "Unable to retrieve task comments." },
            {
                status: error.response?.status || 500,
                headers: {
                    "Cache-Control": "no-store, max-age=0"
                }
            }
        );
    }
}

/* =========================
   Create Task Comment
========================= */

export async function POST(request, { params }) {
    try {
        const taskId = params.id;
        const body = await request.json();

        if (!body.content || !body.content.trim()) {
            return NextResponse.json(
                { message: "Comment content is required." },
                { status: 400 }
            );
        }

        const response = await authenticatedRequest("/comments", {
            method: "post",
            data: {
                commentable_id: taskId,
                commentable_type: "task",
                content: body.content.trim()
            }
        });

        return NextResponse.json(response.data, {
            status: response.status
        });

    } catch (error) {
        console.error("Unable to create task comment:", error);

        return NextResponse.json(
            { message: "Unable to create task comment." },
            { status: error.response?.status || 500 }
        );
    }
}
