package com.autosphere.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

/**
 * Maps to the "cars" array in the original db.json. Kept as a flat entity
 * (sellerId is a plain string column, not a JPA @ManyToOne) so the JSON
 * shape returned to the React frontend is identical to what json-server
 * used to return - no frontend changes required to read/display a car.
 */
@Entity
@Table(name = "cars")
public class Car {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false)
    private String make;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private Integer year;

    @Column(nullable = false)
    private Double price;

    private Integer mileage;

    @Column(name = "fuel_type")
    private String fuelType;

    private String transmission;

    private String color;
    

    @Column(name = "car_condition")
    private String condition;

    private String location;

    @Column(length = 4000)
    private String description;

    // Frontend sends the photo as a base64 data URL (FileReader.readAsDataURL),
    // not a short image URL - that can easily be 100KB+ of text, so this needs
    // to be a large text column, not a length-limited VARCHAR.
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String image;

    // Deliberately a plain string FK (not @ManyToOne User) - see class comment.
    @Column(name = "seller_id", nullable = false, length = 64)
    private String sellerId;

    private String status;

    @Column(name = "created_at")
    private String createdAt;

    public Car() {
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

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

    public String getSellerId() { return sellerId; }
    public void setSellerId(String sellerId) { this.sellerId = sellerId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
