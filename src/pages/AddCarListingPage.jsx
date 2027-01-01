import { useNavigate } from "react-router-dom";
import CarForm from "../components/CarForm";
import carService from "../services/carService";
import { useAuth } from "../context/AuthContext";
import "./CarFormPage.css";

export default function AddCarListingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleCreate = async (carData) => {
    const created = await carService.createCar({ ...carData, sellerId: user.id });
    navigate(`/cars/${created.id}`);
  };

  return (
    <div className="container form-page">
      <div className="page-header">
        <p className="eyebrow">Sell a Car</p>
        <h1>Add a new listing</h1>
      </div>
      <CarForm onSubmit={handleCreate} submitLabel="Publish listing" />
    </div>
  );
}
