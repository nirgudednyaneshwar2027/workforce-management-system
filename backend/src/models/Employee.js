const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Employee = sequelize.define(
    "Employee",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true
        },

        department_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        employee_code: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true
        },

        designation: {
            type: DataTypes.STRING(100),
            allowNull: false
        },

        salary: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },

        joining_date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        phone: {
            type: DataTypes.STRING(20),
            allowNull: true
        },

        address: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        profile_photo: {
            type: DataTypes.STRING(255),
            allowNull: true
        }
    },
    {
        tableName: "employees",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at"
    }
);

module.exports = Employee;