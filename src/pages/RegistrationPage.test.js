import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import RegistrationPage from "./RegistrationPage";
import { AuthProvider } from "../context/AuthContext";

// authService talks to a real backend via axios, which isn't available in
// the test environment, so we mock it and only assert on the client-side
// validation behaviour that RegistrationPage is responsible for.
jest.mock("../services/authService", () => ({
  __esModule: true,
  default: {
    register: jest.fn(() => Promise.resolve({ id: "u1" })),
    getCurrentUser: () => null,
  },
}));

function renderPage() {
  return render(
    // RegistrationPage renders <OAuthButtons>, which includes Google's
    // <GoogleLogin> button - that component throws if it isn't inside a
    // GoogleOAuthProvider, so the test tree needs one too (a dummy client ID
    // is fine here since we never trigger a real Google sign-in in these tests).
    <GoogleOAuthProvider clientId="test-client-id">
      <MemoryRouter>
        <AuthProvider>
          <RegistrationPage />
        </AuthProvider>
      </MemoryRouter>
    </GoogleOAuthProvider>
  );
}

test("shows validation errors and blocks submit when the form is empty", () => {
  renderPage();

  fireEvent.click(screen.getByRole("button", { name: /register/i }));

  expect(screen.getByText(/full name is required/i)).toBeInTheDocument();
  expect(screen.getByText(/email is required/i)).toBeInTheDocument();
  expect(screen.getByText(/password is required/i)).toBeInTheDocument();
});

test("flags mismatched passwords", () => {
  renderPage();

  fireEvent.change(screen.getByLabelText(/^full name$/i), { target: { value: "Dennis Lim" } });
  fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "dennis@example.com" } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "password123" } });
  fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: "password124" } });

  fireEvent.click(screen.getByRole("button", { name: /register/i }));

  expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
});

test("submits successfully once all fields are valid", async () => {
  renderPage();

  fireEvent.change(screen.getByLabelText(/^full name$/i), { target: { value: "Dennis Lim" } });
  fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "dennis@example.com" } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "password123" } });
  fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: "password123" } });

  fireEvent.click(screen.getByRole("button", { name: /register/i }));

  expect(await screen.findByText(/account created successfully/i)).toBeInTheDocument();
});
