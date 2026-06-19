const express = require("express");
const router = express.Router();
const {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  getStats,
} = require("../controllers/application.controller");
const { protect } = require("../middleware/auth.middleware");
const {
  validate,
  applicationRules,
} = require("../middleware/validate.middleware");

// All application routes are protected
router.use(protect);

// IMPORTANT: /stats must be defined BEFORE /:id
// otherwise Express will treat "stats" as an :id param
router.get("/stats", getStats);

// GET  /api/applications        - list with search/filter/pagination
// POST /api/applications        - create new
router.route("/").get(getApplications).post(applicationRules, validate, createApplication);

// GET    /api/applications/:id  - get one
// PUT    /api/applications/:id  - update
// DELETE /api/applications/:id  - delete
router
  .route("/:id")
  .get(getApplication)
  .put(applicationRules, validate, updateApplication)
  .delete(deleteApplication);

module.exports = router;
