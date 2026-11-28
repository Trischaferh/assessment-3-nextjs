import authenticatedRequest from "./authenticatedApi";

export async function testEndpoint(endpoint) {
    try {
        const response = await authenticatedRequest(endpoint);

        console.log(`${endpoint} response:`, response.data);

        return response.data;
    } catch (error) {
        console.error(
            `${endpoint} request failed:`,
            error.response?.data || error.message
        );

        throw error;
    }
}