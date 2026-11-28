import axios from "axios";

const api = axios.create({
    baseURL: process.env.API_URL,
    headers: {
        "Workspaces-Identifier": process.env.WORKSPACE_ID,
        "X-Integration-Name": process.env.INTEGRATION_NAME,
        Accept: "application/json",
        "Content-Type": "application/json"
    }
});

export default api;