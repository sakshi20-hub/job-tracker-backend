const { body, validationResult } = require("express-validator");

// Run validation and return errors if any
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg, // Return first error message
    });
  }
  next();
};

// Auth validation rules
const registerRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const loginRules = [
  body("email").isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

// Application validation rules
const applicationRules = [
  body("companyName").trim().notEmpty().withMessage("Company name is required"),
  body("jobPosition").trim().notEmpty().withMessage("Job position is required"),
  body("jobType")
    .optional()
    .isIn(["Internship", "Full-Time", "Part-Time", "Remote", "Contract"])
    .withMessage("Invalid job type"),
  body("status")
    .optional()
    .isIn(["Applied", "OA", "Interview", "Rejected", "Accepted"])
    .withMessage("Invalid status"),
  body("appliedDate")
    .optional()
    .isISO8601()
    .withMessage("Applied date must be a valid date"),
  body("interviewDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Interview date must be a valid date"),
];

module.exports = { validate, registerRules, loginRules, applicationRules };
