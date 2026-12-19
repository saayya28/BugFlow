
import axios from "axios";

// Backend API configuration
const api = axios.create({
    baseURL: "http://localhost:5000/api/bugs",
    timeout: 10000
});

// Retrieve all bugs
export const getBugs = async (filters = {}) => {
    const response = await api.get("/", {
        params: filters
    });

    return response.data.data;
};

// Retrieve a specific bug
export const getBugById = async (id) => {
    const response = await api.get(`/${id}`);
    return response.data.data;
};

// Create a new bug
export const createBug = async (bug) => {
    const response = await api.post("/", bug);
    return response.data.data;
};

// Update an existing bug
export const updateBug = async (id, bug) => {
    const response = await api.put(`/${id}`, bug);
    return response.data.data;
};

// Delete a bug
export const deleteBug = async (id) => {
    const response = await api.delete(`/${id}`);
    return response.data;
};

// Extract useful error messages
export const getErrorMessage = (error) => {
    const validationErrors = error.response?.data?.errors;

    if (Array.isArray(validationErrors)) {
        return validationErrors
            .map(item => item.message)
            .join(". ");
    }

    return error.response?.data?.message ||
        error.message ||
        "Something went wrong";
};
