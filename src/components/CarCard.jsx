import { useState } from "react";
import { Link } from "react-router-dom";
import "./CarCard.css";

function formatPrice(price) {
  return new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 0 }).format(
    price
  );
}

export default function CarCard({ car }) {
  // some listings have a blank/broken image url - fall back to a placeholder
  // instead of showing the browser's broken-image icon
  const [imageFailed, setImageFailed] = useState(false);
  const hasWorkingImage = Boolean(car.image) && !imageFailed;

  return (
    <Link to={`/cars/${car.id}`} className="car-card">
      <div className="car-card__image">
        {hasWorkingImage ? (
          <img
            src={car.image}
            alt={`${car.make} ${car.model}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="car-card__image-fallback" aria-hidden="true">
            <span>{car.make} {car.model}</span>
          </div>
        )}
        <span className="car-card__price">{formatPrice(car.price)}</span>
      </div>
      <div className="car-card__body">
        <h3>
          {car.make} {car.model}
        </h3>
        <p className="car-card__meta">
          {car.year} · {car.mileage.toLocaleString()} km · {car.transmission}
        </p>
        <p className="car-card__location">{car.location}</p>
      </div>
    </Link>
  );
}
