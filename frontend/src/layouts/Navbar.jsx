
import { Navbar, Container, Nav, Dropdown, Badge } from "react-bootstrap";

import {
  Bell,
  PersonCircle,
  Gear,
  BoxArrowRight
} from "react-bootstrap-icons";

const AppNavbar = () => {
  return (
    <Navbar bg="white" className="border-bottom shadow-sm py-3">
      <Container fluid>

        <Navbar.Brand className="fw-semibold">
          Dashboard
        </Navbar.Brand>

        <Nav className="ms-auto align-items-center gap-3">

          <Nav.Link className="position-relative text-dark">
            <Bell size={21} />
            <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
              3
            </Badge>
          </Nav.Link>

          <Dropdown align="end">
            <Dropdown.Toggle variant="light" className="border-0">
              <PersonCircle size={25} />
              <span className="ms-2">Admin User</span>
            </Dropdown.Toggle>

            <Dropdown.Menu>
              <Dropdown.Item>
                <PersonCircle className="me-2" />
                My Profile
              </Dropdown.Item>

              <Dropdown.Item>
                <Gear className="me-2" />
                Settings
              </Dropdown.Item>

              <Dropdown.Divider />

              <Dropdown.Item className="text-danger">
                <BoxArrowRight className="me-2" />
                Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>

        </Nav>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
