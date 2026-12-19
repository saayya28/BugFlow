
const mongoose = require("mongoose");

const bugSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Bug title is required"],
            trim: true,
            minlength: 3,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, "Bug description is required"],
            trim: true,
            minlength: 10,
            maxlength: 5000
        },

        project: {
            type: String,
            required: [true, "Project name is required"],
            trim: true,
            maxlength: 100
        },

        severity: {
            type: String,
            enum: ["Critical", "High", "Medium", "Low"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: ["Open", "In Progress", "Testing", "Resolved"],
            default: "Open"
        },

        reportedBy: {
            type: String,
            required: [true, "Reporter name is required"],
            trim: true,
            maxlength: 100
        },

        assignedTo: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "Unassigned"
        },

        stepsToReproduce: {
            type: String,
            trim: true,
            maxlength: 5000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Bug", bugSchema);
