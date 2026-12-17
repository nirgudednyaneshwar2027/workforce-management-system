
import React from "react";
import {
  Card,
  Row,
  Col,
  InputGroup,
  Form,
  Container,
} from "react-bootstrap";
import { FaSearch } from "react-icons/fa";

const EmployeeManagement = () => {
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
                120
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
                112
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
                8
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
                />
              </InputGroup>
            </Col>

            <Col xs={12} md={4}>
              <Form.Select>
                <option value="">All Departments</option>
                <option value="Engineering">Engineering</option>
                <option value="HR">Human Resources</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
              </Form.Select>
            </Col>

          </Row>

        </Card.Body>
      </Card>

    </Container>
  );
};

export default EmployeeManagement;
