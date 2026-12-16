
import { Container, Row, Col } from "react-bootstrap";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import AppNavbar from "./Navbar";

const DashboardLayout = () => {
  return (
    <Container fluid className="p-0">
      <Row className="g-0">

        <Col md={2}>
          <Sidebar />
        </Col>

        <Col md={10}>
          <AppNavbar />

          <div className="p-4 bg-light min-vh-100">
            <Outlet />
          </div>
        </Col>

      </Row>
    </Container>
  );
};

export default DashboardLayout;
