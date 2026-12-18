const Employee = require("../models/Employee");
const User = require("../models/User");
const { Op } = require("sequelize");
const sequelize = require("../config/db");
const Department = require("../models/Department");
const bcrypt = require("bcrypt");
const getEmployees = async (req, res, next) => {
  try {
    const { search, department_id } = req.query;

    // 1. Pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = 20;
    const offset = (page - 1) * limit;

    // 2. Dynamic conditions
    const where = {};

    if (department_id) {
      where.department_id = Number(department_id);
    }

    if (search) {
      where[Op.or] = [
        { employee_code: { [Op.like]: `%${search}%` } },
        { designation: { [Op.like]: `%${search}%` } },
        { "$User.name$": { [Op.like]: `%${search}%` } },
        { "$User.email$": { [Op.like]: `%${search}%` } },
      ];
    }

    // 3. Fetch employees with pagination
    const { count, rows: employees } = await Employee.findAndCountAll({
      where,
      include: [
        {
          model: User,
          attributes: ["name", "email"],
          required: true,
        },
        {
          model: Department,
          attributes: ["id", "department_name"],
          required: false,
        },
      ],
      limit,
      offset,
      order: [["created_at", "DESC"]],
      distinct: true,
    });

    // 4. Pagination details
    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      success: true,
      data: employees,
      pagination: {
        totalEmployees: count,
        currentPage: page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getEmployeeById = async (req, res, next) => {
  console.log("run getEmployeeByID");
  try {
    const employeeId = req.params.id;

    if (!employeeId) {
      const error = new Error("Employee ID is required!");
      error.statusCode = 400;
      return next(error);
    }

    const employee = await Employee.findOne({
      where: {
        id: employeeId,
      },
      include: [
        {
          model: User,
          attributes: ["id", "name", "email"],
        },
        {
          model: Department,
          attributes: ["id", "department_name"],
        },
      ],
    });
console.log(employee)
    if (!employee) {
      const error = new Error("Employee not found!");
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: "Employee fetched successfully!",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

const createEmployee = async (req, res, next) => {
  let transaction;

  try {
    // 1. Start transaction
    transaction = await sequelize.transaction();

    const payload = req.body;

    // 2. Check duplicate email
    const existingUser = await User.findOne({
      where: {
        email: payload.email,
      },
      transaction,
    });

    if (existingUser) {
      const error = new Error("Email already exists!");
      error.statusCode = 409;
      throw error;
    }

    // 3. Check whether department exists
    const department = await Department.findByPk(payload.department_id, {
      transaction,
    });

    if (!department) {
      const error = new Error("Department not found!");
      error.statusCode = 404;
      throw error;
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(payload.password, 10);

    // 5. Create User
    const user = await User.create(
      {
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
        role: payload.role,
      },
      { transaction }
    );

    // 6. Generate employee code
    const employeeCode = await generateEmployeeCode(transaction);

    // 7. Create Employee
    const employee = await Employee.create(
      {
        user_id: user.id,
        department_id: payload.department_id,
        employee_code: employeeCode,
        designation: payload.designation,
        phone: payload.phone,
        address: payload.address,
        salary: payload.salary,
        joining_date: payload.joining_date,
      },
      { transaction }
    );

    // 8. Commit transaction
    await transaction.commit();

    // 9. Send response
    return res.status(201).json({
      success: true,
      message: "Employee created successfully!",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        employee,
      },
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    return next(error);
  }
};

// 4. Generate Employee Code
async function generateEmployeeCode(transaction) {
  const lastEmployee = await Employee.findOne({
    order: [["id", "DESC"]],
    transaction,
  });

  const nextId = lastEmployee ? lastEmployee.id + 1 : 1;

  return `EMP${String(nextId).padStart(3, "00")}`;
}
//update employee
const updateEmployees = async (req, res, next) => {
  const id = req.params.id;
  let transaction;

  try {
    transaction = await sequelize.transaction();

    // 1. Validate employee ID
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      const error = new Error("Please enter a valid employee ID!");
      error.statusCode = 400;
      throw error;
    }

    // 2. Find employee
    const employee = await Employee.findByPk(id, { transaction });

    if (!employee) {
      const error = new Error("Employee not found!");
      error.statusCode = 404;
      throw error;
    }

    // 3. Allow only editable fields
    const allowedFields = [
      "department_id",
      "designation",
      "salary",
      "joining_date",
      "phone",
      "address",
      "profile_photo",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    }

    // 4. Check empty request
    if (Object.keys(updateData).length === 0) {
      const error = new Error("No valid fields provided for update!");
      error.statusCode = 400;
      throw error;
    }

    // 5. Update employee
    const updatedEmployee = await employee.update(updateData, {
      transaction,
    });

    // 6. Commit transaction
    await transaction.commit();

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: "Employee updated successfully!",
      data: updatedEmployee,
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    return next(error);
  }
};

const deleteEmployees = async (req, res, next) => {
  const id = req.params.id;
  let transaction;

  try {
    transaction = await sequelize.transaction();

    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      const error = new Error("Please enter a valid employee ID!");
      error.statusCode = 400;
      throw error;
    }

    // 1. Find employee
    const employee = await Employee.findByPk(id, { transaction });

    if (!employee) {
      const error = new Error("Employee not found!");
      error.statusCode = 404;
      throw error;
    }

    // 2. Delete employee
    await employee.destroy({ transaction });

    // 3. Commit transaction
    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully!",
      data: employee,
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    return next(error);
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployees,
  deleteEmployees,
};
