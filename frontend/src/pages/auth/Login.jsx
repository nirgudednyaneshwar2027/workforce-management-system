
import { Card, Form, Button } from "react-bootstrap";

const Login = () => {
  return (
    <Card className="border-0 shadow-sm p-4">
      <Card.Body>
        <h3 className="fw-bold mb-2">Welcome Back!</h3>

        <p className="text-muted mb-4">
          Sign in to access your workforce dashboard.
        </p>

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter your email"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter your password"
            />
          </Form.Group>

          <div className="text-end mb-3">
            <a href="/forgot-password" className="text-decoration-none">
              Forgot Password?
            </a>
          </div>

          <Button variant="primary" className="w-100">
            Sign In
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default Login;
