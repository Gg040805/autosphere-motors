import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import carService from "../services/carService";
import CarCard from "../components/CarCard";
import CarCardSkeleton from "../components/CarCardSkeleton";
import { validateMinMaxPrice } from "../utils/validators";
import "./CarListingPage.css";

const SKELETON_COUNT = 6;
const PAGE_SIZE = 12;

export default function CarListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [cars, setCars] = useState([]);
  const [total, setTotal] = useState(0);
  const page = Math.max(1, Math.floor(Number(searchParams.get("page"))) || 1);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");

  const [filters, setFilters] = useState({
    make: searchParams.get("make") || "",
    model: searchParams.get("model") || "",
    year: searchParams.get("year") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
  });

  const fetchCars = async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const result = await carService.searchCars(activeFilters, page, PAGE_SIZE);
      setCars(result.cars);
      setTotal(result.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch whenever the URL query string changes (e.g. arriving from Home page search)
  useEffect(() => {
    const urlFilters = {
      make: searchParams.get("make") || "",
      model: searchParams.get("model") || "",
      year: searchParams.get("year") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
    };
    setFilters(urlFilters);
    fetchCars(urlFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    if (filterError) setFilterError("");
  };

  const handleFilter = (e) => {
    e.preventDefault();

    const rangeError = validateMinMaxPrice(filters.minPrice, filters.maxPrice);
    if (rangeError) {
      setFilterError(rangeError);
      return;
    }
    setFilterError("");

    const params = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    setSearchParams(params);
  };

  const goToPage = (next) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(next));
    setSearchParams(params);
  };

  const handleReset = () => {
    setFilters({ make: "", model: "", year: "", minPrice: "", maxPrice: "" });
    setFilterError("");
    setSearchParams({});
  };

  return (
    <div className="container listing-page">
      <div className="page-header">
        <p className="eyebrow">Browse Cars</p>
        <h1>Used car listings</h1>
      </div>

      <form className="filter-bar card" onSubmit={handleFilter}>
        <div className="field">
          <label htmlFor="make">Make</label>
          <input id="make" name="make" value={filters.make} onChange={handleChange} placeholder="Honda" />
        </div>
        <div className="field">
          <label htmlFor="model">Model</label>
          <input id="model" name="model" value={filters.model} onChange={handleChange} placeholder="Civic" />
        </div>
        <div className="field">
          <label htmlFor="year">Year of registration</label>
          <input id="year" name="year" type="number" value={filters.year} onChange={handleChange} placeholder="2021" />
        </div>
        <div className="field">
          <label htmlFor="minPrice">Min price (RM)</label>
          <input id="minPrice" name="minPrice" type="number" value={filters.minPrice} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="maxPrice">Max price (RM)</label>
          <input id="maxPrice" name="maxPrice" type="number" value={filters.maxPrice} onChange={handleChange} />
        </div>
        <div className="filter-bar__actions">
          <button type="submit" className="btn btn-primary">
            Apply filters
          </button>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Reset
          </button>
        </div>
        {filterError && (
          <div className="filter-bar__error field-error" role="alert">
            {filterError}
          </div>
        )}
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="car-grid" aria-busy="true" aria-label="Loading listings">
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <CarCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        !error && (
          <>
            <p className="listing-count">{total} car(s) found</p>
            {cars.length === 0 ? (
              <div className="empty-state">No cars match your search. Try adjusting your filters.</div>
            ) : (
              <div className="car-grid">
                {cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            )}
            {pageCount > 1 && (
              <nav className="pagination" aria-label="Pages">
                <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                  Previous
                </button>
                <span>
                  Page {page} of {pageCount}
                </span>
                <button type="button" className="btn btn-outline" disabled={page >= pageCount} onClick={() => goToPage(page + 1)}>
                  Next
                </button>
              </nav>
            )}
          </>
        )
      )}
    </div>
  );
}
