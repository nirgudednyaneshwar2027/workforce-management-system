
const { body, validationResult } = require("express-validator");

const validateEmployee = [
  // Users table validation
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email"),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters"),

  // Employees table validation
  body("department_id")
    .notEmpty()
    .withMessage("Department is required")
    .isInt({ min: 1 })
    .withMessage("Invalid department ID"),

  body("designation")
    .trim()
    .notEmpty()
    .withMessage("Designation is required"),

  body("salary")
    .notEmpty()
    .withMessage("Salary is required")
    .isFloat({ min: 0 })
    .withMessage("Salary cannot be negative"),

  body("joining_date")
    .notEmpty()
    .withMessage("Joining date is required")
    .isISO8601()
    .withMessage("Joining date must be a valid date (YYYY-MM-DD)"),

  // Check validation errors
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array().map(error => ({
          field: error.path,
          message: error.msg
        }))
      });
    }

    next();
  }
];

module.exports = validateEmployee;
