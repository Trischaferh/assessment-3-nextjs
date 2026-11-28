
import { testEndpoint } from "../../lib/testApi";

// Change this value to inspect a different endpoint
const ENDPOINT = "/projects";

export default async function ApiTestPage() {
    try {
        const result = await testEndpoint(ENDPOINT);

        return (
            <main className="container mt-4">
                <h1>API Test</h1>
                <h2>Endpoint: {ENDPOINT}</h2>

                <pre>
                    {JSON.stringify(result, null, 2)}
                </pre>
            </main>
        );
    } catch (error) {
        return (
            <main className="container mt-4">
                <h1>API Test</h1>
                <p>Unable to retrieve data. Check the server terminal.</p>
            </main>
        );
    }
}
