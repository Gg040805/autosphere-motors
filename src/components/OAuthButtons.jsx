import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import "./OAuthButtons.css";

const GITHUB_CLIENT_ID = process.env.REACT_APP_GITHUB_CLIENT_ID;
const GITHUB_REDIRECT_URI =
  process.env.REACT_APP_GITHUB_REDIRECT_URI || `${window.location.origin}/oauth/github/callback`;

const FACEBOOK_CLIENT_ID = process.env.REACT_APP_FACEBOOK_CLIENT_ID;
const FACEBOOK_REDIRECT_URI =
  process.env.REACT_APP_FACEBOOK_REDIRECT_URI || `${window.location.origin}/oauth/facebook/callback`;

// small helper so the GitHub callback page knows where to send the user
// back to after a successful login (mirrors LoginPage's `redirectTo` logic)
function storeReturnPath(pathname) {
  sessionStorage.setItem("asm_oauth_return_to", pathname || "/profile");
}

// Generates a random, one-time `state` value and stashes it in
// sessionStorage before we leave for the provider. The callback page checks
// the value the provider sends back matches this one, which is the standard
// OAuth defence against CSRF/session-fixation on the redirect step - without
// it, an attacker could trick a victim's browser into completing a login
// flow that was initiated by the attacker.
//
// Keyed per-provider (not one shared key) so that opening two OAuth flows in
// different tabs (e.g. GitHub in one, Facebook in another) can't have the
// second overwrite the first's expected state and fail its CSRF check.
function createAndStoreOAuthState(provider) {
  const state =
    window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  sessionStorage.setItem(`asm_oauth_state_${provider}`, state);
  return state;
}

export default function OAuthButtons({ onError }) {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/profile";

  const handleGoogleSuccess = async (credentialResponse) => {
    setSubmitting(true);
    try {
      await loginWithGoogle(credentialResponse.credential);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      onError?.(err.message || "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGithubClick = () => {
    if (!GITHUB_CLIENT_ID) return; // button is hidden in this case, but guard anyway
    storeReturnPath(redirectTo);
    const state = createAndStoreOAuthState("github");
    const params = new URLSearchParams({
      client_id: GITHUB_CLIENT_ID,
      redirect_uri: GITHUB_REDIRECT_URI,
      scope: "read:user user:email",
      allow_signup: "true",
      state,
    });
    window.location.href = `https://github.com/login/oauth/authorize?${params.toString()}`;
  };

  const handleFacebookClick = () => {
    if (!FACEBOOK_CLIENT_ID) return; // button is hidden in this case, but guard anyway
    storeReturnPath(redirectTo);
    const state = createAndStoreOAuthState("facebook");
    const params = new URLSearchParams({
      response_type: "code",
      client_id: FACEBOOK_CLIENT_ID,
      redirect_uri: FACEBOOK_REDIRECT_URI,
      scope: "email,public_profile",
      state,
    });
    window.location.href = `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  };

  // Providers with no Client ID configured get their button hidden rather
  // than shown-then-erroring-on-click - a missing env var is a setup issue,
  // not something the person clicking the button can do anything about.
  const githubConfigured = Boolean(GITHUB_CLIENT_ID);
  const facebookConfigured = Boolean(FACEBOOK_CLIENT_ID);

  return (
    <div className="oauth-buttons">
      <div className="oauth-divider">
        <span>or continue with</span>
      </div>

      <div className="oauth-row">
        <div className="oauth-google-wrap">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => onError?.("Google sign-in was cancelled or failed.")}
            useOneTap={false}
            text="continue_with"
            shape="pill"
            width="100%"
          />
        </div>

        {githubConfigured && (
          <button
            type="button"
            className="btn btn-oauth btn-github"
            onClick={handleGithubClick}
            disabled={submitting}
          >
            <GithubMark /> Continue with GitHub
          </button>
        )}

        {facebookConfigured && (
          <button
            type="button"
            className="btn btn-oauth btn-facebook"
            onClick={handleFacebookClick}
            disabled={submitting}
          >
            <FacebookMark /> Continue with Facebook
          </button>
        )}
      </div>
    </div>
  );
}

function GithubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38
        0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01
        1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95
        0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27
        2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82
        1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48
        0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M16 8.05A8 8 0 1 0 6.75 16v-5.63H4.72V8.05h2.03V6.28c0-2.02
        1.19-3.13 3.01-3.13.87 0 1.78.16 1.78.16v1.99h-1c-1 0-1.31.63-1.31
        1.27v1.48h2.22l-.36 2.32H9.23V16A8.01 8.01 0 0 0 16 8.05Z"/>
    </svg>
  );
}
