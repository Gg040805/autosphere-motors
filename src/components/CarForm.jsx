import { useState } from "react";
import {
  validateRequired,
  validateYear,
  validatePrice,
  validateMileage,
  validateImageUrl,
} from "../utils/validators";

const EMPTY_CAR = {
  make: "",
  model: "",
  year: "",
  price: "",
  mileage: "",
  fuelType: "Petrol",
  transmission: "Automatic",
  color: "",
  condition: "Used",
  location: "",
  description: "",
  image: "",
};

const FIELD_VALIDATORS = {
  make: (v) => validateRequired(v, "Make"),
  model: (v) => validateRequired(v, "Model"),
  year: (v) => validateYear(v),
  price: (v) => validatePrice(v),
  mileage: (v) => validateMileage(v),
  location: (v) => validateRequired(v, "Location"),
  image: (v) => validateImageUrl(v),
};

export default function CarForm({ initialValues, onSubmit, submitLabel = "Save listing" }) {
  const [form, setForm] = useState({ ...EMPTY_CAR, ...initialValues });
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageError, setImageError] = useState("");

  const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB - keeps db.json (JSON file) from bloating

  const handleImageFile = (e) => {
    const file = e.target.files && e.target.files[0];
    setImageError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("Image is too large - please choose a file under 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.onerror = () => setImageError("Couldn't read that file, please try again.");
    reader.readAsDataURL(file);
  };

  const validateField = (name, values = form) => {
    const validator = FIELD_VALIDATORS[name];
    return validator ? validator(values[name], values) : "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    if (touched[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, nextForm) }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (!FIELD_VALIDATORS[name]) return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name) }));
  };

  const validateAll = () => {
    const errors = {};
    Object.keys(FIELD_VALIDATORS).forEach((name) => {
      const message = validateField(name);
      if (message) errors[name] = message;
    });
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = validateAll();
    setFieldErrors(errors);
    setTouched(Object.fromEntries(Object.keys(FIELD_VALIDATORS).map((k) => [k, true])));

    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted fields before saving.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        year: Number(form.year),
        price: Number(form.price),
        mileage: Number(form.mileage),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const errClass = (name) => (fieldErrors[name] ? "input-error" : "");

  return (
    <form className="card car-form" onSubmit={handleSubmit} noValidate>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="field-row">
        <div className="field">
          <label htmlFor="make">Make</label>
          <input
            id="make"
            name="make"
            value={form.make}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errClass("make")}
          />
          {fieldErrors.make && <p className="field-error">{fieldErrors.make}</p>}
        </div>
        <div className="field">
          <label htmlFor="model">Model</label>
          <input
            id="model"
            name="model"
            value={form.model}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errClass("model")}
          />
          {fieldErrors.model && <p className="field-error">{fieldErrors.model}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="year">Year of registration</label>
          <input
            id="year"
            name="year"
            type="number"
            value={form.year}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errClass("year")}
          />
          {fieldErrors.year && <p className="field-error">{fieldErrors.year}</p>}
        </div>
        <div className="field">
          <label htmlFor="price">Price (RM)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errClass("price")}
          />
          {fieldErrors.price && <p className="field-error">{fieldErrors.price}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="mileage">Mileage (km)</label>
          <input
            id="mileage"
            name="mileage"
            type="number"
            value={form.mileage}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errClass("mileage")}
          />
          {fieldErrors.mileage && <p className="field-error">{fieldErrors.mileage}</p>}
        </div>
        <div className="field">
          <label htmlFor="color">Colour</label>
          <input id="color" name="color" value={form.color} onChange={handleChange} />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="fuelType">Fuel type</label>
          <select id="fuelType" name="fuelType" value={form.fuelType} onChange={handleChange}>
            <option>Petrol</option>
            <option>Diesel</option>
            <option>Hybrid</option>
            <option>Electric</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="transmission">Transmission</label>
          <select id="transmission" name="transmission" value={form.transmission} onChange={handleChange}>
            <option>Automatic</option>
            <option>Manual</option>
          </select>
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="condition">Condition</label>
          <select id="condition" name="condition" value={form.condition} onChange={handleChange}>
            <option>Used</option>
            <option>Recon</option>
            <option>Certified Pre-Owned</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            value={form.location}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errClass("location")}
          />
          {fieldErrors.location && <p className="field-error">{fieldErrors.location}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="image">Car photo</label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          onChange={handleImageFile}
          className={errClass("image")}
        />
        {imageError && <p className="field-error">{imageError}</p>}
        {fieldErrors.image && <p className="field-error">{fieldErrors.image}</p>}
        {form.image && (
          <img
            src={form.image}
            alt="Selected car preview"
            className="image-preview"
          />
        )}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
