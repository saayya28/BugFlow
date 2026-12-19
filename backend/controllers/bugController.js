
const Bug = require("../models/Bug");

// Fields that users are allowed to modify
const editableFields = [
    "title",
    "description",
    "project",
    "severity",
    "status",
    "reportedBy",
    "assignedTo",
    "stepsToReproduce"
];

const statuses = [
    "Open", "In Progress", "Testing", "Resolved"
];

const severities = [
    "Critical", "High", "Medium", "Low"
];

// Send error response
const fail = (res, status, message) => {
    return res.status(status).json({
        success: false,
        message
    });
};

// Extract only permitted fields
const pickFields = (body) => {
    return Object.fromEntries(
        editableFields
            .filter(field =>
                Object.prototype.hasOwnProperty.call(body, field)
            )
            .map(field => [field, body[field]])
    );
};

// Validate request body
const validBody = (body) => {
    return body &&
        typeof body === "object" &&
        !Array.isArray(body);
};

// Validate MongoDB ObjectId
const validId = (id) => {
    return /^[0-9a-fA-F]{24}$/.test(id);
};

// Handle common errors
const handleError = (res, error) => {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(error.errors).map(err => ({
                field: err.path,
                message: err.message
            }))
        });
    }

    if (error.name === "CastError") {
        return fail(res, 400, "Invalid value");
    }

    console.error("Bug API error:", error.message);
    return fail(res, 500, "Internal server error");
};

// CREATE a bug
const createBug = async (req, res) => {
    try {
        if (!validBody(req.body)) {
            return fail(res, 400, "Invalid request body");
        }

        const data = pickFields(req.body);

        if (Object.values(data).some(value =>
            typeof value !== "string"
        )) {
            return fail(res, 400, "Bug fields must be strings");
        }

        const bug = await Bug.create(data);

        return res.status(201).json({
            success: true,
            data: bug
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// READ all bugs
const getBugs = async (req, res) => {
    try {
        const {
            status,
            severity,
            project,
            search,
            sort = "desc"
        } = req.query;

        const filter = {};

        for (const value of [
            status, severity, project, search, sort
        ]) {
            if (
                value !== undefined &&
                typeof value !== "string"
            ) {
                return fail(
                    res, 400, "Invalid query parameter"
                );
            }
        }

        if (status !== undefined) {
            if (!statuses.includes(status)) {
                return fail(res, 400, "Invalid status");
            }
            filter.status = status;
        }

        if (severity !== undefined) {
            if (!severities.includes(severity)) {
                return fail(res, 400, "Invalid severity");
            }
            filter.severity = severity;
        }

        if (project !== undefined) {
            const name = project.trim();

            if (!name || name.length > 100) {
                return fail(res, 400, "Invalid project name");
            }

            filter.project = name;
        }

        if (search !== undefined) {
            const term = search.trim();

            if (term.length > 150) {
                return fail(res, 400, "Search text too long");
            }

            if (term) {
                const escaped = term.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                );

                filter.title = {
                    $regex: escaped,
                    $options: "i"
                };
            }
        }

        if (!["asc", "desc"].includes(sort)) {
            return fail(res, 400, "Invalid sort order");
        }

        const bugs = await Bug.find(filter).sort({
            createdAt: sort === "asc" ? 1 : -1
        });

        return res.status(200).json({
            success: true,
            count: bugs.length,
            data: bugs
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// READ one bug
const getBugById = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid bug ID");
        }

        const bug = await Bug.findById(req.params.id);

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        return res.status(200).json({
            success: true,
            data: bug
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE a bug
const updateBug = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid bug ID");
        }

        if (!validBody(req.body)) {
            return fail(res, 400, "Invalid request body");
        }

        const updates = pickFields(req.body);

        if (Object.keys(updates).length === 0) {
            return fail(res, 400, "No editable fields provided");
        }

        if (Object.values(updates).some(value =>
            typeof value !== "string"
        )) {
            return fail(res, 400, "Bug fields must be strings");
        }

        const bug = await Bug.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        return res.status(200).json({
            success: true,
            data: bug
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE a bug
const deleteBug = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return fail(res, 400, "Invalid bug ID");
        }

        const bug = await Bug.findByIdAndDelete(
            req.params.id
        );

        if (!bug) {
            return fail(res, 404, "Bug not found");
        }

        return res.status(200).json({
            success: true,
            message: "Bug deleted successfully"
        });
    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    createBug,
    getBugs,
    getBugById,
    updateBug,
    deleteBug
};
