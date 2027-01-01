package com.autosphere.api.dto;

/**
 * Used for POST /cars, PUT /cars/{id} and PATCH /cars/{id}.
 *
 * Declared as plain (unvalidated) fields rather than using @NotBlank etc.
 * here because PATCH must accept a partial body. Required-field validation
 * for POST/PUT is done explicitly in CarService, where we can tell "field
 * omitted" apart from "field not relevant to this verb".
 *
 * id, sellerId, status and createdAt may be present in the JSON (the
 * frontend's updateCar() sends the whole merged car object back, including
 * these), but they are intentionally NOT trusted from the client - the
 * server always keeps the authoritative id/sellerId and only lets status
 * be explicitly changed by an authenticated owner.
 */
public class CarRequest {
    private String make;
    private String model;
    private Integer year;
    private Double price;
    private Integer mileage;
    private String fuelType;
    private String transmission;
    private String color;
    private String condition;
    private String location;
    private String description;
    private String image;
    private String status;
    private String createdAt;

    // Present only because the frontend's PUT payload includes them; ignored server-side.
    private String id;
    private String sellerId;

    public String getMake() { return make; }
    public void setMake(String make) { this.make = make; }

    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public Integer getMileage() { return mileage; }
    public void setMileage(Integer mileage) { this.mileage = mileage; }

    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }

    public String getTransmission() { return transmission; }
    public void setTransmission(String transmission) { this.transmission = transmission; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getSellerId() { return sellerId; }
    public void setSellerId(String sellerId) { this.sellerId = sellerId; }
}
