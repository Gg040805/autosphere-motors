import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import carService from "../services/carService";
import { useAuth } from "../context/AuthContext";
import "./CarDetailsPage.css";

function formatPrice(price) {
  return new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 0 }).format(
    price
  );
}

export default function CarDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setLoading(true);
    carService
      .getCarById(id)
      .then(setCar)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const isOwner = isAuthenticated && car && user?.id === car.sellerId;

  const handleDelete = async () => {
    if (!window.confirm("Delete this listing? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await carService.deleteCar(id);
      navigate("/cars");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <p className="loading-state">Loading car details…</p>;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;
  if (!car) return null;

  return (
    <div className="container details-page">
      <Link to="/cars" className="details-back">
        ← Back to listings
      </Link>

      <div className="details-grid">
        <div className="details-image">
          {car.image && !imageFailed ? (
            <img
              src={car.image}
              alt={`${car.make} ${car.model}`}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="details-image-fallback" aria-hidden="true">
              <span>{car.make} {car.model}</span>
            </div>
          )}
        </div>

        <div className="details-info">
          <span className="badge badge-success">{car.status || "Available"}</span>
          <h1>
            {car.make} {car.model} ({car.year})
          </h1>
          <p className="details-price">{formatPrice(car.price)}</p>

          <dl className="spec-list">
            <div>
              <dt>Mileage</dt>
              <dd>{car.mileage != null ? `${car.mileage.toLocaleString()} km` : "—"}</dd>
            </div>
            <div>
              <dt>Transmission</dt>
              <dd>{car.transmission}</dd>
            </div>
            <div>
              <dt>Fuel type</dt>
              <dd>{car.fuelType}</dd>
            </div>
            <div>
              <dt>Colour</dt>
              <dd>{car.color}</dd>
            </div>
            <div>
              <dt>Condition</dt>
              <dd>{car.condition}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{car.location}</dd>
            </div>
          </dl>

          <h3>Description</h3>
          <p className="details-description">{car.description}</p>

          {isOwner && (
            <div className="details-actions">
              <Link to={`/cars/${car.id}/edit`} className="btn btn-primary">
                Edit listing
              </Link>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Deleting…" : "Delete listing"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
