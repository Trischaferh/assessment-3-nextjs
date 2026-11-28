import { cookies } from "next/headers";
import api from "./api";

export default async function authenticatedRequest(endpoint) {

    // Read the authentication token from the cookie
    const cookieStore = cookies();
    const token = cookieStore.get("workspace_token")?.value;

    // Check that a token exists
    if (!token) {
        throw new Error("User is not authenticated.");
    }

    // Send an authenticated API request
    return api.get(endpoint, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}