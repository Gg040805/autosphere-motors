import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import RegistrationPage from "./pages/RegistrationPage";
import LoginPage from "./pages/LoginPage";
import CarListingPage from "./pages/CarListingPage";
import CarDetailsPage from "./pages/CarDetailsPage";
import UserProfilePage from "./pages/UserProfilePage";
import AddCarListingPage from "./pages/AddCarListingPage";
import EditCarListingPage from "./pages/EditCarListingPage";
import OAuthCallbackPage from "./pages/OAuthCallbackPage";
import NotFoundPage from "./pages/NotFoundPage";

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || "";

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/register" element={<RegistrationPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/oauth/github/callback" element={<OAuthCallbackPage provider="github" />} />
              <Route path="/oauth/facebook/callback" element={<OAuthCallbackPage provider="facebook" />} />
              <Route path="/cars" element={<CarListingPage />} />
              <Route path="/cars/new" element={<ProtectedRoute><AddCarListingPage /></ProtectedRoute>} />
              <Route path="/cars/:id" element={<CarDetailsPage />} />
              <Route path="/cars/:id/edit" element={<ProtectedRoute><EditCarListingPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;
