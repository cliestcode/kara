// src/routes/searchRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { searchAll } = require("../controllers/searchController");

router.get("/", auth, searchAll);

module.exports = router;
