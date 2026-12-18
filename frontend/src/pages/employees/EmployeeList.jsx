
import React, { useEffect, useState } from "react";

import {
  Table,
  Badge,
  Button,
  Image,
  Card,
  Row,
  Col,
  InputGroup,
  Form,
  Container,
  Pagination, Modal
} from "react-bootstrap";

import {
  FaEye,
  FaEdit,
  FaTrash,
  FaSearch,
} from "react-icons/fa";

import { toast } from "react-toastify";

import "./EmployeeList.css";
import axiosInstance from "../../services/api";

const EmployeeManagement = () => {
  // Search and filter states
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Employee data
  const [employees, setEmployees] = useState([]);
  const [totalEmployees, setTotalEmployees] = useState(0);

  // Pagination states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Error state
  const [error, setError] = useState("");

  //send request to backend for show profile
  const [profile, setProfile] = useState(0);

  const [show, setShow] = useState(false)
  const [empDetails, setEmpDetails] = useState({});
  // 1. Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // 2. Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, dept]);

  // 3. Fetch employees
  useEffect(() => {
    const searchEmployee = async () => {
      try {
        setError("");

        const response = await axiosInstance.get("/employees", {
          params: {
            search: debouncedSearch,
            department_id: dept,
            page: page,
          },
        });

        setEmployees(response.data.data);

        setTotalEmployees(
          response.data.pagination.totalEmployees
        );

        setTotalPages(
          response.data.pagination.totalPages
        );

      } catch (error) {
        console.log("Error fetching employees:", error);

        const message =
          error.response?.data?.message ||
          "Failed to fetch employees. Please try again.";

        setError(message);

        toast.error(message);

        setEmployees([]);
        setTotalEmployees(0);
        setTotalPages(1);
      }
    };

    searchEmployee();
  }, [debouncedSearch, dept, page]);

  useEffect(() => {
    if (!profile) return;
    const controller = new AbortController();
    const showProfile = async () => {
      try {
        setError("");
        const response = await axiosInstance.get(`/employees/${profile}`, { signal: controller.signal });

        setEmpDetails(response.data.data);
        setShow(true);
      } catch (error) {
        if (error.code === "ERR_CANCELED") return;

        const message =
          error.response?.data?.message ||
          "Failed to fetch employee details.";

        setError(message);
        toast.error(message);
      }
    }
    showProfile();
    return () => {
      controller.abort();
    };
  }, [profile])

  function handleClose() {
    setShow(false);
  }
  return (
    <Container fluid className="p-0">

      {/* Page Header */}
      <div className="mb-4">
        <h2 className="fw-bold">Employee Management</h2>

        <p className="text-muted mb-0">
          Manage your organization's employees
        </p>
      </div>

      {/* Summary Cards */}
      <Row className="g-3 mb-4">

        <Col xs={12} md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <Card.Title className="text-muted fs-6">
                Total Employees
              </Card.Title>

              <Card.Text className="fs-2 fw-bold mb-0">
                {totalEmployees}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <Card.Title className="text-muted fs-6">
                Active Employees
              </Card.Title>

              <Card.Text className="fs-2 fw-bold text-success mb-0">
                --
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <Card.Title className="text-muted fs-6">
                Departments
              </Card.Title>

              <Card.Text className="fs-2 fw-bold mb-0">
                5
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>

      </Row>

      {/* Employee Directory */}
      <Card className="border-0 shadow-sm">
        <Card.Body>

          <h5 className="fw-bold mb-3">
            Employee Directory
          </h5>

          {/* Search and Filter */}
          <Row className="g-3 mb-4">

            <Col xs={12} md={8}>
              <InputGroup>
                <InputGroup.Text className="bg-white">
                  <FaSearch className="text-muted" />
                </InputGroup.Text>

                <Form.Control
                  type="text"
                  placeholder="Search by name, email or employee ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </InputGroup>
            </Col>

            <Col xs={12} md={4}>
              <Form.Select
                value={dept}
                onChange={(e) => setDept(e.target.value)}
              >
                <option value="">All Departments</option>
                <option value="1">IT</option>
                <option value="2">HR</option>
                <option value="3">Finance</option>
                <option value="4">Sales</option>
                <option value="10">Operations</option>
              </Form.Select>
            </Col>

          </Row>

          {/* Employee Table */}
          <div className="employee-table-wrapper">

            <Table hover className="align-middle mb-0">

              <thead className="table-light">
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {error ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center py-4 text-danger"
                    >
                      {error}
                    </td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center py-4 text-muted"
                    >
                      No employees found.
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => (
                    <tr key={employee.id}>

                      <td>
                        <div className="d-flex align-items-center gap-2">

                          <Image
                            src="https://placehold.co/40x40"
                            roundedCircle
                            width={40}
                            height={40}
                          />

                          <div>
                            <div className="fw-semibold">
                              {employee.User?.name}
                            </div>

                            <small className="text-muted">
                              {employee.User?.email}
                            </small>
                          </div>

                        </div>
                      </td>

                      <td>{employee.employee_code}</td>

                      <td>
                        {employee.Department?.department_name || "-"}
                      </td>

                      <td>{employee.designation}</td>

                      <td>{employee.joining_date}</td>

                      <td>
                        <Badge bg="success">
                          Active
                        </Badge>
                      </td>

                      <td>
                        <div className="d-flex gap-2">

                          <Button size="sm" variant="light" onClick={(e) => setProfile(employee.id)}>
                            <FaEye />
                          </Button>

                          <Button size="sm" variant="light">
                            <FaEdit />
                          </Button>

                          <Button size="sm" variant="light">
                            <FaTrash className="text-danger" />
                          </Button>

                        </div>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </Table>
            {/* ---------Employee Profile--------- */}
            <Modal show={show} onHide={handleClose}>
              <Modal.Header closeButton>
                <Modal.Title>Employee Profile</Modal.Title>
              </Modal.Header>

              <Modal.Body>
               <Row>
                <Col md={8}>
                  <div className="d-flex">
                  <Image
                            src="https://placehold.co/90x90"
                            roundedCircle
                            width={90}
                            height={90}
                          />
                          <div className="ms-2">
                            <h4>{empDetails.User?.name}</h4>br
                            

                          </div>
                  </div>
               
                </Col>
               </Row>
              </Modal.Body>

              <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                  Close
                </Button>
              </Modal.Footer>
            </Modal>
          </div>

          {/* Pagination */}
          {!error && totalPages > 0 && (
            <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-3">

              <small className="text-muted">
                Showing{" "}
                {totalEmployees === 0
                  ? 0
                  : (page - 1) * 20 + 1}
                {" - "}
                {Math.min(page * 20, totalEmployees)}
                {" of "}
                {totalEmployees} employees
              </small>

              <Pagination className="mb-0">

                <Pagination.Prev
                  disabled={page === 1}
                  onClick={() => setPage((prev) => prev - 1)}
                />

                {Array.from(
                  { length: totalPages },
                  (_, index) => (
                    <Pagination.Item
                      key={index + 1}
                      active={page === index + 1}
                      onClick={() => setPage(index + 1)}
                    >
                      {index + 1}
                    </Pagination.Item>
                  )
                )}

                <Pagination.Next
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                />

              </Pagination>

            </div>
          )}

        </Card.Body>
      </Card>

    </Container>
  );
};

export default EmployeeManagement;
