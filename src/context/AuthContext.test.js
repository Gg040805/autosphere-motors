import { render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext";

// authService talks to a real backend via axios, which isn't available in
// the test environment, so it's mocked here. This test exercises the
// Google login path end-to-end through the context (the piece that was
// previously untested - see OAuthCallbackPage.test.js for the GitHub path).
const mockLoginWithGoogle = jest.fn();
const mockLoginWithGithub = jest.fn();
jest.mock("./../services/authService", () => ({
  __esModule: true,
  default: {
    getCurrentUser: () => null,
    loginWithGoogle: (...args) => mockLoginWithGoogle(...args),
    loginWithGithub: (...args) => mockLoginWithGithub(...args),
  },
}));

// A tiny consumer component so the test can trigger loginWithGoogle and
// observe the resulting context state, without needing to render the real
// <GoogleLogin> button (which requires a live Google script and isn't
// something a unit test should depend on).
function GoogleLoginProbe() {
  const { user, isAuthenticated, loginWithGoogle } = useAuth();
  return (
    <div>
      {/* Real callers (OAuthButtons.jsx) catch this themselves and show an
          error banner - this probe does the same so a rejected sign-in
          doesn't surface as an unhandled promise rejection in the test. */}
      <button onClick={() => loginWithGoogle("fake-google-id-token").catch(() => {})}>
        Sign in with Google
      </button>
      <p data-testid="auth-state">{isAuthenticated ? `signed-in:${user.name}` : "signed-out"}</p>
    </div>
  );
}

beforeEach(() => {
  mockLoginWithGoogle.mockReset();
  mockLoginWithGithub.mockReset();
});

test("loginWithGoogle updates the shared auth context on success", async () => {
  mockLoginWithGoogle.mockResolvedValue({ id: "u1", name: "Dennis Lim" });

  render(
    <AuthProvider>
      <GoogleLoginProbe />
    </AuthProvider>
  );

  expect(screen.getByTestId("auth-state")).toHaveTextContent("signed-out");

  screen.getByRole("button", { name: /sign in with google/i }).click();

  await waitFor(() =>
    expect(screen.getByTestId("auth-state")).toHaveTextContent("signed-in:Dennis Lim")
  );
  expect(mockLoginWithGoogle).toHaveBeenCalledWith("fake-google-id-token");
});

test("loginWithGoogle leaves the user signed out if authService rejects", async () => {
  mockLoginWithGoogle.mockRejectedValue(new Error("Google sign-in failed. Please try again."));

  render(
    <AuthProvider>
      <GoogleLoginProbe />
    </AuthProvider>
  );

  screen.getByRole("button", { name: /sign in with google/i }).click();

  // Give the rejected promise a tick to settle, then confirm state didn't change.
  await waitFor(() => expect(mockLoginWithGoogle).toHaveBeenCalled());
  expect(screen.getByTestId("auth-state")).toHaveTextContent("signed-out");
});
