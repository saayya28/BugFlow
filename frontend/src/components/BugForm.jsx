
import { useId, useState } from "react";

const severities = ["Critical", "High", "Medium", "Low"];

const statuses = [
    "Open",
    "In Progress",
    "Testing",
    "Resolved"
];

function createFormValues(bug) {
    return {
        title: bug?.title ?? "",
        description: bug?.description ?? "",
        project: bug?.project ?? "",
        severity: bug?.severity ?? "Medium",
        status: bug?.status ?? "Open",
        reportedBy: bug?.reportedBy ?? "",
        assignedTo: bug?.assignedTo ?? "Unassigned",
        stepsToReproduce: bug?.stepsToReproduce ?? ""
    };
}

function validateBug(values) {
    const errors = {};

    if (values.title.length < 3 || values.title.length > 150) {
        errors.title = "Title must contain 3 to 150 characters.";
    }

    if (
        values.description.length < 10 ||
        values.description.length > 5000
    ) {
        errors.description =
            "Description must contain 10 to 5000 characters.";
    }

    if (!values.project || values.project.length > 100) {
        errors.project = "Enter a valid project name.";
    }

    if (!values.reportedBy || values.reportedBy.length > 100) {
        errors.reportedBy = "Enter a valid reporter name.";
    }

    if (values.assignedTo.length > 100) {
        errors.assignedTo = "Assignee cannot exceed 100 characters.";
    }

    if (!severities.includes(values.severity)) {
        errors.severity = "Select a valid severity.";
    }

    if (!statuses.includes(values.status)) {
        errors.status = "Select a valid status.";
    }

    if (values.stepsToReproduce.length > 5000) {
        errors.stepsToReproduce = "Maximum 5000 characters allowed.";
    }

    return errors;
}

export default function BugForm({
    initialBug = null,
    onSubmit,
    onCancel,
    saving = false
}) {
    const id = useId();

    const [formData, setFormData] = useState(
        () => createFormValues(initialBug)
    );

    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setErrors(previous => ({
            ...previous,
            [name]: ""
        }));

        setSubmitError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (saving) return;

        const data = Object.fromEntries(
            Object.entries(formData).map(
                ([key, value]) => [key, value.trim()]
            )
        );

        data.assignedTo = data.assignedTo || "Unassigned";

        const validationErrors = validateBug(data);

        setErrors(validationErrors);
        setSubmitError("");

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        try {
            await onSubmit(data);
        } catch (error) {
            setSubmitError(
                error.message || "Unable to save the bug."
            );
        }
    }

    function fieldProps(name) {
        return {
            id: `${id}-${name}`,
            name,
            value: formData[name],
            onChange: handleChange,
            disabled: saving,
            "aria-invalid": Boolean(errors[name]),
            "aria-describedby": errors[name]
                ? `${id}-${name}-error`
                : undefined
        };
    }

    function fieldError(name) {
        return errors[name] && (
            <span
                id={`${id}-${name}-error`}
                className="bug-form__error"
                role="alert"
            >
                {errors[name]}
            </span>
        );
    }

    return (
        <form
            className="bug-form"
            onSubmit={handleSubmit}
            noValidate
            aria-busy={saving}
        >
            <div className="bug-form__field">
                <label htmlFor={`${id}-title`}>Bug title *</label>
                <input
                    {...fieldProps("title")}
                    placeholder="Enter a descriptive title"
                    required
                    minLength={3}
                    maxLength={150}
                />
                {fieldError("title")}
            </div>

            <div className="bug-form__grid">
                <div className="bug-form__field">
                    <label htmlFor={`${id}-project`}>Project *</label>
                    <input
                        {...fieldProps("project")}
                        placeholder="Project name"
                        required
                        maxLength={100}
                    />
                    {fieldError("project")}
                </div>

                <div className="bug-form__field">
                    <label htmlFor={`${id}-severity`}>Severity</label>
                    <select {...fieldProps("severity")}>
                        {severities.map(value => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                    {fieldError("severity")}
                </div>

                <div className="bug-form__field">
                    <label htmlFor={`${id}-status`}>Status</label>
                    <select {...fieldProps("status")}>
                        {statuses.map(value => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                    {fieldError("status")}
                </div>

                <div className="bug-form__field">
                    <label htmlFor={`${id}-reportedBy`}>Reported by *</label>
                    <input
                        {...fieldProps("reportedBy")}
                        placeholder="Reporter name"
                        required
                        maxLength={100}
                    />
                    {fieldError("reportedBy")}
                </div>

                <div className="bug-form__field">
                    <label htmlFor={`${id}-assignedTo`}>Assigned to</label>
                    <input
                        {...fieldProps("assignedTo")}
                        placeholder="Developer name"
                        maxLength={100}
                    />
                    {fieldError("assignedTo")}
                </div>
            </div>

            <div className="bug-form__field">
                <label htmlFor={`${id}-description`}>Description *</label>
                <textarea
                    {...fieldProps("description")}
                    placeholder="Describe the issue in detail..."
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={4}
                />
                {fieldError("description")}
            </div>

            <div className="bug-form__field">
                <label htmlFor={`${id}-stepsToReproduce`}>
                    Steps to reproduce
                </label>
                <textarea
                    {...fieldProps("stepsToReproduce")}
                    placeholder="Describe how to reproduce the issue..."
                    maxLength={5000}
                    rows={3}
                />
                {fieldError("stepsToReproduce")}
            </div>

            {submitError && (
                <p className="bug-form__submit-error" role="alert">
                    {submitError}
                </p>
            )}

            <div className="bug-form__actions">
                <button
                    type="button"
                    className="bug-form__cancel"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className="bug-form__submit"
                    disabled={saving}
                >
                    {saving
                        ? "Saving..."
                        : initialBug
                            ? "Update Bug"
                            : "Report Bug"}
                </button>
            </div>
        </form>
    );
}
