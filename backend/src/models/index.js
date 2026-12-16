const User = require("./User");
const Department = require("./Department");
const Employee = require("./Employee");
const RefreshToken = require("./RefreshToken");
// User and Employee: One-to-One
User.hasOne(Employee, {
    foreignKey: "user_id"
});

Employee.belongsTo(User, {
    foreignKey: "user_id"
});

// Department and Employee: One-to-Many
Department.hasMany(Employee, {
    foreignKey: "department_id"
});

Employee.belongsTo(Department, {
    foreignKey: "department_id"
});

User.hasMany(RefreshToken, {
    foreignKey: "user_id",
  });
  
  RefreshToken.belongsTo(User, {
    foreignKey: "user_id",
  });

  module.exports = {
    User,
    Department,
    Employee,
    RefreshToken
};