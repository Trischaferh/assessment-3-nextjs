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

/* =========================
   Create Project
========================= */

export async function POST(request) {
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

        const response = await authenticatedRequest("/projects", {
            method: "post",
            data: {
                name,
                description
            }
        });

        return NextResponse.json(response.data, {
            status: response.status
        });

    } catch (error) {
        console.error("Error creating project:", error);

        return NextResponse.json(
            {
                message: error.response?.data?.message || "Unable to create project."
            },
            { status: error.response?.status || 500 }
        );
    }
}