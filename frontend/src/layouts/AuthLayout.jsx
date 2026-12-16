import { Container, Row, Col } from "react-bootstrap";
import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <Container fluid className="min-vh-100">
      <Row className="min-vh-100">

        {/* Left Branding Section */}
        <Col
          md={6}
          className="d-none d-md-flex flex-column justify-content-center align-items-center bg-primary text-white p-5"
        >
          <h1 className="fw-bold">Workforce</h1>

          <h3 className="mt-4 text-center">
            Manage Your Workforce Efficiently
          </h3>

          <p className="text-center mt-3">
            Manage employees, departments, attendance and leaves
            from one platform.
          </p>
        </Col>

        {/* Right Login Section */}
        <Col
          xs={12}
          md={6}
          className="d-flex justify-content-center align-items-center bg-light p-4"
        >
          <div className="w-100" style={{ maxWidth: "420px" }}>
            <Outlet />
          </div>
        </Col>

      </Row>
    </Container>
  );
};

export default AuthLayout;