import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import carService from "../services/carService";
import CarCard from "../components/CarCard";
import "./HomePage.css";

export default function HomePage() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState({ make: "", maxPrice: "" });

  useEffect(() => {
    carService
      .getCars()
      .then((cars) => setFeatured(cars.slice(0, 3)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.make) params.set("make", search.make);
    if (search.maxPrice) params.set("maxPrice", search.maxPrice);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    <div>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">AutoSphere Motors Sdn. Bhd.</p>
            <h1>Find your next car, or sell the one you're driving now.</h1>
            <p className="hero__sub">
              Browse verified used car listings across Penang, filter by make, model, year and
              price, and deal directly with sellers.
            </p>

            <form className="hero__search" onSubmit={handleSearch}>
              <div className="field">
                <label htmlFor="make">Make</label>
                <input
                  id="make"
                  placeholder="e.g. Honda, Toyota"
                  value={search.make}
                  onChange={(e) => setSearch({ ...search, make: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="maxPrice">Max price (RM)</label>
                <input
                  id="maxPrice"
                  type="number"
                  placeholder="e.g. 80000"
                  value={search.maxPrice}
                  onChange={(e) => setSearch({ ...search, maxPrice: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-accent hero__search-btn">
                Search cars
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section__header">
          <h2>Recently listed</h2>
          <Link to="/cars">View all listings →</Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p className="loading-state">Loading listings…</p>
        ) : (
          !error && (
            <div className="car-grid">
              {featured.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}
