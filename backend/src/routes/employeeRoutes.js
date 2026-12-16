const express = require("express");
const { verifyToken } = require("../middleware/authMiddleware");
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployees,
  deleteEmployees,
} = require("../controllers/employeeController");

const validateEmployee = require("../middleware/employeeValidation");

router.get("/", verifyToken, getEmployees);
router.get("/:id", verifyToken, getEmployeeById);
router.post("/", verifyToken, validateEmployee, createEmployee);
router.patch("/:id", verifyToken, updateEmployees);
router.delete("/:id", verifyToken, deleteEmployees);

module.exports = router;
