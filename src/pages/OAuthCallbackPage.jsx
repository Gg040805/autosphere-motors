import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPages.css";

const GITHUB_REDIRECT_URI =
  process.env.REACT_APP_GITHUB_REDIRECT_URI || `${window.location.origin}/oauth/github/callback`;
const FACEBOOK_REDIRECT_URI =
  process.env.REACT_APP_FACEBOOK_REDIRECT_URI || `${window.location.origin}/oauth/facebook/callback`;

// Per-provider bits that differ between the two authorization-code flows.
// Both GitHub and Facebook land here with the same query-string shape
// (?code=...&state=... on success, ?error=... if the user declines), so one
// component handles both - only the label, redirect URI, and which
// AuthContext method to call actually change.
const PROVIDERS = {
  github: {
    label: "GitHub",
    redirectUri: GITHUB_REDIRECT_URI,
    login: (auth, code, redirectUri) => auth.loginWithGithub(code, redirectUri),
  },
  facebook: {
    label: "Facebook",
    redirectUri: FACEBOOK_REDIRECT_URI,
    login: (auth, code, redirectUri) => auth.loginWithFacebook(code, redirectUri),
  },
};

// GitHub/Facebook redirect here with either ?code=... (success) or
// ?error=... (user denied access / something went wrong). We exchange the
// code for a session via the backend, then send the user back where they
// started. `provider` picks which one this instance of the route is for
// (see the two /oauth/*/callback routes in App.js); it defaults to
// "github" so any existing links to this page without the prop keep working.
export default function OAuthCallbackPage({ provider = "github" }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { label, redirectUri, login } = PROVIDERS[provider];
  const [status, setStatus] = useState("working"); // working | error
  const [message, setMessage] = useState(`Completing ${label} sign-in…`);
  const ranOnce = useRef(false);

  useEffect(() => {
    if (ranOnce.current) return;
    ranOnce.current = true;

    const error = searchParams.get("error");
    const code = searchParams.get("code");
    const returnedState = searchParams.get("state");
    const expectedState = sessionStorage.getItem(`asm_oauth_state_${provider}`);
    const returnTo = sessionStorage.getItem("asm_oauth_return_to") || "/profile";

    // Always clear the one-time state value so it can't be replayed.
    sessionStorage.removeItem(`asm_oauth_state_${provider}`);

    if (error) {
      setStatus("error");
      setMessage(`${label} sign-in was cancelled.`);
      return;
    }

    if (!code) {
      setStatus("error");
      setMessage(`Missing authorization code from ${label}.`);
      return;
    }

    // CSRF check: the `state` the provider sends back must match the one we
    // generated before redirecting. A mismatch (or a missing expected value,
    // e.g. this callback being opened cold with no login attempt in
    // progress) means this isn't a request we can trust - reject it instead
    // of exchanging the code.
    if (!expectedState || returnedState !== expectedState) {
      setStatus("error");
      setMessage("Sign-in request could not be verified. Please try logging in again.");
      return;
    }

    login(auth, code, redirectUri)
      .then(() => {
        sessionStorage.removeItem("asm_oauth_return_to");
        navigate(returnTo, { replace: true });
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message || `${label} sign-in failed.`);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, navigate, provider]);

  return (
    <div className="container auth-page">
      <div className="auth-card card" style={{ textAlign: "center" }}>
        <h1>{status === "error" ? "Sign-in failed" : "Signing you in…"}</h1>
        <p className="auth-sub">{message}</p>
        {status === "error" && (
          <button className="btn btn-primary btn-block" onClick={() => navigate("/login")}>
            Back to login
          </button>
        )}
      </div>
    </div>
  );
}
