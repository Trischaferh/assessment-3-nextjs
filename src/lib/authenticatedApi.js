
import { cookies } from "next/headers";
import api from "./api";

/* =========================
   Authenticated API Request
========================= */

export default async function authenticatedRequest(endpoint, options = {}) {
    const cookieStore = cookies();
    const token = cookieStore.get("workspace_token")?.value;

    if (!token) {
        throw new Error("User is not authenticated.");
    }

    const {
        method = "get",
        data,
        ...config
    } = options;

    return api.request({
        url: endpoint,
        method,
        data,
        ...config,
        headers: {
            ...config.headers,
            Authorization: `Bearer ${token}`
        }
    });
}
