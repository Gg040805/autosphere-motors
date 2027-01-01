import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import OAuthCallbackPage from "./OAuthCallbackPage";
import { AuthProvider } from "../context/AuthContext";

// authService talks to a real backend via axios, which isn't available in
// the test environment, so we mock it and only assert on the client-side
// behaviour OAuthCallbackPage is responsible for: reading the query string,
// checking the CSRF state, and reporting success/failure to the user.
const mockLoginWithGithub = jest.fn();
const mockLoginWithFacebook = jest.fn();
jest.mock("../services/authService", () => ({
  __esModule: true,
  default: {
    loginWithGithub: (...args) => mockLoginWithGithub(...args),
    loginWithFacebook: (...args) => mockLoginWithFacebook(...args),
    getCurrentUser: () => null,
  },
}));

function renderCallback(search) {
  return render(
    <MemoryRouter initialEntries={[`/oauth/github/callback${search}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/oauth/github/callback" element={<OAuthCallbackPage provider="github" />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

function renderFacebookCallback(search) {
  return render(
    <MemoryRouter initialEntries={[`/oauth/facebook/callback${search}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/oauth/facebook/callback" element={<OAuthCallbackPage provider="facebook" />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  mockLoginWithGithub.mockReset();
  mockLoginWithFacebook.mockReset();
  sessionStorage.clear();
});

test("completes sign-in when GitHub returns a matching state and code", async () => {
  sessionStorage.setItem("asm_oauth_state_github", "abc123");
  mockLoginWithGithub.mockResolvedValue({ id: "u1", name: "Dennis Lim" });

  renderCallback("?code=validcode&state=abc123");

  await waitFor(() => expect(mockLoginWithGithub).toHaveBeenCalledWith("validcode", expect.any(String)));
});

test("shows a cancelled message when GitHub returns an error param", async () => {
  sessionStorage.setItem("asm_oauth_state_github", "abc123");

  renderCallback("?error=access_denied");

  expect(await screen.findByText(/sign-in was cancelled/i)).toBeInTheDocument();
  expect(mockLoginWithGithub).not.toHaveBeenCalled();
});

test("rejects the callback when the state does not match (possible CSRF)", async () => {
  sessionStorage.setItem("asm_oauth_state_github", "abc123");

  renderCallback("?code=validcode&state=someone-elses-state");

  expect(await screen.findByText(/could not be verified/i)).toBeInTheDocument();
  expect(mockLoginWithGithub).not.toHaveBeenCalled();
});

test("shows a failure message when the backend rejects the exchanged code", async () => {
  sessionStorage.setItem("asm_oauth_state_github", "abc123");
  mockLoginWithGithub.mockRejectedValue(new Error("GitHub sign-in failed. Please try again."));

  renderCallback("?code=expiredcode&state=abc123");

  expect(await screen.findByText(/github sign-in failed/i)).toBeInTheDocument();
});

// Regression test for the two-tabs / repeated-attempt scenario: after one
// failed attempt clears its state key, a fresh attempt (new state value,
// as a real click on the login button would generate) must still be able
// to complete - nothing from the failed attempt should linger and block it.
test("succeeds on a second attempt after an earlier failed attempt", async () => {
  sessionStorage.setItem("asm_oauth_state_github", "first-attempt-state");
  mockLoginWithGithub.mockRejectedValueOnce(new Error("GitHub sign-in failed. Please try again."));

  const { unmount } = renderCallback("?code=badcode&state=first-attempt-state");
  expect(await screen.findByText(/github sign-in failed/i)).toBeInTheDocument();
  unmount();

  sessionStorage.setItem("asm_oauth_state_github", "second-attempt-state");
  mockLoginWithGithub.mockResolvedValueOnce({ id: "u1", name: "Dennis Lim" });

  renderCallback("?code=goodcode&state=second-attempt-state");

  await waitFor(() =>
    expect(mockLoginWithGithub).toHaveBeenCalledWith("goodcode", expect.any(String))
  );
});

test("completes sign-in when Facebook returns a matching state and code", async () => {
  sessionStorage.setItem("asm_oauth_state_facebook", "fbstate789");
  mockLoginWithFacebook.mockResolvedValue({ id: "u1", name: "Dennis Lim" });

  renderFacebookCallback("?code=validcode&state=fbstate789");

  await waitFor(() =>
    expect(mockLoginWithFacebook).toHaveBeenCalledWith("validcode", expect.any(String))
  );
});

test("shows a cancelled message when Facebook returns an error param", async () => {
  sessionStorage.setItem("asm_oauth_state_facebook", "fbstate789");

  renderFacebookCallback("?error=user_cancelled_login");

  expect(await screen.findByText(/facebook sign-in was cancelled/i)).toBeInTheDocument();
  expect(mockLoginWithFacebook).not.toHaveBeenCalled();
});

test("shows a failure message when the backend rejects the exchanged Facebook code", async () => {
  sessionStorage.setItem("asm_oauth_state_facebook", "fbstate789");
  mockLoginWithFacebook.mockRejectedValue(new Error("Facebook sign-in failed. Please try again."));

  renderFacebookCallback("?code=expiredcode&state=fbstate789");

  expect(await screen.findByText(/facebook sign-in failed/i)).toBeInTheDocument();
});

// Two flows in separate tabs (e.g. GitHub started in one tab, Facebook in
// another) must not clobber each other's expected `state` value now that
// each provider has its own sessionStorage key.
test("a pending Facebook state does not interfere with a GitHub callback", async () => {
  sessionStorage.setItem("asm_oauth_state_github", "github-state");
  sessionStorage.setItem("asm_oauth_state_facebook", "facebook-state");
  mockLoginWithGithub.mockResolvedValue({ id: "u1", name: "Dennis Lim" });

  renderCallback("?code=validcode&state=github-state");

  await waitFor(() => expect(mockLoginWithGithub).toHaveBeenCalledWith("validcode", expect.any(String)));
  // the still-pending Facebook attempt's state must be untouched
  expect(sessionStorage.getItem("asm_oauth_state_facebook")).toBe("facebook-state");
});
