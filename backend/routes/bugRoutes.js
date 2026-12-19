
const express = require("express");

const {
    createBug,
    getBugs,
    getBugById,
    updateBug,
    deleteBug
} = require("../controllers/bugController");

const router = express.Router();

router.route("/")
    .get(getBugs)
    .post(createBug);

router.route("/:id")
    .get(getBugById)
    .put(updateBug)
    .patch(updateBug)
    .delete(deleteBug);

module.exports = router;
