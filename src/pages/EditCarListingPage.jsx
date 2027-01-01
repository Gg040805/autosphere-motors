import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CarForm from "../components/CarForm";
import carService from "../services/carService";
import "./CarFormPage.css";

export default function EditCarListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    carService
      .getCarById(id)
      .then(setCar)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (carData) => {
    await carService.updateCar(id, { ...car, ...carData });
    navigate(`/cars/${id}`);
  };

  if (loading) return <p className="loading-state">Loading listing…</p>;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="container form-page">
      <div className="page-header">
        <p className="eyebrow">Manage Listing</p>
        <h1>
          Edit {car.make} {car.model}
        </h1>
      </div>
      <CarForm initialValues={car} onSubmit={handleUpdate} submitLabel="Save changes" />
    </div>
  );
}
