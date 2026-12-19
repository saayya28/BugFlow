const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID, randomBytes } = require("node:crypto");

const API_URL = "http://localhost:5000/api";

// Reusable API request function
async function request(path, method = "GET", body) {
    const options = {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        signal: AbortSignal.timeout(15000)
    };

    if (body !== undefined) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${path}`, options);
    const data = await response.json();

    return {
        status: response.status,
        body: data
    };
}

test("BugFlow API Integration Tests", async (t) => {

    const runId = randomUUID();
    const title = `API Test Bug ${runId}`;
    const temporaryIds = new Set();

    let bugId;

    // Cleanup only records created by this test suite
    t.after(async () => {
        for (const id of temporaryIds) {
            const result = await request(`/bugs/${id}`, "DELETE");

            assert.ok(
                [200, 404].includes(result.status),
                "Temporary record cleanup failed"
            );
        }
    });

    // Test 1: Health check
    await t.test("API health check", async () => {
        const result = await request("/health");

        assert.equal(result.status, 200);
        assert.equal(result.body.success, true);
    });

    // Test 2: Create bug
    await t.test("Create a valid bug", async () => {

        const result = await request("/bugs", "POST", {
            title,
            description: "Temporary bug for automated integration testing.",
            project: `Test Project ${runId}`,
            severity: "High",
            status: "Open",
            reportedBy: "Automated Test",
            assignedTo: "Unassigned",
            stepsToReproduce: "Run the automated test suite."
        });

        const created = result.body.data;

        if (created?._id && created.title === title) {
            temporaryIds.add(created._id);
            bugId = created._id;
        }

        assert.equal(result.status, 201);
        assert.equal(result.body.success, true);
        assert.equal(created.title, title);
        assert.ok(bugId);
    });

    // Test 3: Invalid input
    await t.test("Reject incomplete bug data", async () => {

        const invalidTitle = `Invalid Test ${runId}`;

        const result = await request("/bugs", "POST", {
            title: invalidTitle
        });

        const created = result.body.data;

        if (created?._id && created.title === invalidTitle) {
            temporaryIds.add(created._id);
        }

        assert.equal(result.status, 400);
        assert.equal(result.body.success, false);
    });

    // Test 4: Retrieve all bugs
    await t.test("Retrieve all bugs", async () => {

        assert.ok(bugId);

        const result = await request("/bugs");

        assert.equal(result.status, 200);
        assert.equal(result.body.success, true);
        assert.ok(Array.isArray(result.body.data));

        assert.ok(
            result.body.data.some(bug => bug._id === bugId)
        );
    });

    // Test 5: Retrieve individual bug
    await t.test("Retrieve bug by ID", async () => {

        assert.ok(bugId);

        const result = await request(`/bugs/${bugId}`);

        assert.equal(result.status, 200);
        assert.equal(result.body.success, true);
        assert.equal(result.body.data._id, bugId);
        assert.equal(result.body.data.title, title);
    });

    // Test 6: Update bug status
    await t.test("Update bug status", async () => {

        assert.ok(bugId);

        const result = await request(
            `/bugs/${bugId}`,
            "PATCH",
            { status: "Testing" }
        );

        assert.equal(result.status, 200);
        assert.equal(result.body.success, true);
        assert.equal(result.body.data.status, "Testing");
    });

    // Test 7: Filtering
    await t.test("Filter bugs by severity and status", async () => {

        assert.ok(bugId);

        const filters = [
            {
                field: "severity",
                value: "High"
            },
            {
                field: "status",
                value: "Testing"
            }
        ];

        for (const filter of filters) {

            const result = await request(
                `/bugs?${filter.field}=${filter.value}`
            );

            assert.equal(result.status, 200);
            assert.equal(result.body.success, true);
            assert.ok(Array.isArray(result.body.data));

            // Confirm our test bug is included
            assert.ok(
                result.body.data.some(
                    bug => bug._id === bugId
                )
            );

            // Confirm all returned bugs match the filter
            assert.ok(
                result.body.data.every(
                    bug => bug[filter.field] === filter.value
                )
            );
        }
    });

    // Test 8: Error handling
    await t.test("Handle invalid and nonexistent IDs", async () => {

        const invalid = await request("/bugs/invalid-id");

        assert.equal(invalid.status, 400);
        assert.equal(invalid.body.success, false);

        const nonexistentId = randomBytes(12).toString("hex");

        const missing = await request(
            `/bugs/${nonexistentId}`
        );

        assert.equal(missing.status, 404);
        assert.equal(missing.body.success, false);
    });

    // Test 9: Delete bug
    await t.test("Delete the temporary bug", async () => {

        assert.ok(bugId);

        const result = await request(
            `/bugs/${bugId}`,
            "DELETE"
        );

        assert.equal(result.status, 200);
        assert.equal(result.body.success, true);
    });

    // Test 10: Verify deletion
    await t.test("Verify deleted bug no longer exists", async () => {

        assert.ok(bugId);

        const result = await request(`/bugs/${bugId}`);

        assert.equal(result.status, 404);
        assert.equal(result.body.success, false);
    });
});