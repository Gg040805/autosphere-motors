import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import userService from "../services/userService";
import carService from "../services/carService";
import CarCard from "../components/CarCard";
import "./UserProfilePage.css";

export default function UserProfilePage() {
  const { user, updateUserInContext } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", phone: "", location: "" });
  const [myCars, setMyCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [carsError, setCarsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        location: user.location || "",
      });
    }
    carService
      .getCarsBySeller(user?.id)
      .then(setMyCars)
      .catch((err) => setCarsError(err.message))
      .finally(() => setLoadingCars(false));
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      // Name and email come from the account record and are not editable
      // here (see the disabled inputs below), so only phone/location are
      // ever sent. The server enforces this too - stripReadonlyProfileFields
      // (server/server.js) discards anything else from a PATCH /users/:id
      // body regardless of what a client sends - so this is a courtesy to
      // avoid a confusing round-trip, not the actual security boundary.
      const updated = await userService.patchProfile(user.id, {
        phone: form.phone,
        location: form.location,
      });
      updateUserInContext(updated);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container profile-page">
      <div className="page-header">
        <p className="eyebrow">My Account</p>
        <h1>Profile</h1>
      </div>

      <div className="profile-grid">
        <form className="card profile-form" onSubmit={handleSubmit}>
          <h2>Account details</h2>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" value={form.name} disabled readOnly />
            <p className="field-hint">Not editable here — this comes from your account.</p>
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} disabled readOnly />
            <p className="field-hint">Not editable here — this comes from your account.</p>
          </div>
          <div className="field">
            <label htmlFor="phone">Phone number</label>
            <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="location">Address</label>
            <input id="location" name="location" value={form.location} onChange={handleChange} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>

        <div className="profile-listings">
          <div className="profile-listings__header">
            <h2>My listings</h2>
            <Link to="/cars/new" className="btn btn-accent">
              + Add listing
            </Link>
          </div>

          {loadingCars ? (
            <p className="loading-state">Loading your listings…</p>
          ) : carsError ? (
            <div className="alert alert-error">{carsError}</div>
          ) : myCars.length === 0 ? (
            <div className="empty-state">You haven't listed any cars yet.</div>
          ) : (
            <div className="car-grid car-grid--profile">
              {myCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
