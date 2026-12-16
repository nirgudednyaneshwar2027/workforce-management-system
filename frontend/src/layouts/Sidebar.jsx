
import { Nav } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import {
  Grid,
  People,
  Building,
  CalendarCheck,
  Calendar2Week,
  FileEarmarkText,
  Gear
} from "react-bootstrap-icons";

const Sidebar = () => {
  return (
    <div
      className="bg-dark text-white min-vh-100 p-3"
      style={{ width: "100%" }}
    >
      {/* Logo */}
      <div className="mb-4 text-center">
        <h4 className="fw-bold">Workforce</h4>
        <small className="text-secondary">Management System</small>
      </div>

      <hr className="border-secondary" />

      {/* Navigation */}
      <Nav className="flex-column gap-2">

        <Nav.Link
          as={NavLink}
          to="/dashboard"
          className="text-white"
        >
          <Grid className="me-2" />
          Dashboard
        </Nav.Link>

        <Nav.Link
          as={NavLink}
          to="/dashboard/employees"
          className="text-white"
        >
          <People className="me-2" />
          Employees
        </Nav.Link>

        <Nav.Link
          as={NavLink}
          to="/dashboard/departments"
          className="text-white"
        >
          <Building className="me-2" />
          Departments
        </Nav.Link>

        <Nav.Link
          as={NavLink}
          to="/dashboard/attendance"
          className="text-white"
        >
          <CalendarCheck className="me-2" />
          Attendance
        </Nav.Link>

        <Nav.Link
          as={NavLink}
          to="/dashboard/leaves"
          className="text-white"
        >
          <Calendar2Week className="me-2" />
          Leaves
        </Nav.Link>

        <Nav.Link
          as={NavLink}
          to="/dashboard/documents"
          className="text-white"
        >
          <FileEarmarkText className="me-2" />
          Documents
        </Nav.Link>

        <hr className="border-secondary" />

        <Nav.Link
          as={NavLink}
          to="/dashboard/settings"
          className="text-white"
        >
          <Gear className="me-2" />
          Settings
        </Nav.Link>

      </Nav>
    </div>
  );
};

export default Sidebar;
