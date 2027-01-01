package com.autosphere.api.service;

import com.autosphere.api.dto.CarRequest;
import com.autosphere.api.entity.Car;
import com.autosphere.api.entity.User;
import com.autosphere.api.exception.ApiException;
import com.autosphere.api.repository.CarRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class CarService {

    private final CarRepository carRepository;

    public CarService(CarRepository carRepository) {
        this.carRepository = carRepository;
    }

    private static final int MAX_PAGE_SIZE = 50;

    /**
     * Filtering and paging happen in the database. Without a page number every
     * match is returned; with one (starting at 1) only that page, newest first.
     */
    public Page<Car> getCars(String make, String modelLike, Integer year, String sellerId,
                             Double minPrice, Double maxPrice, Integer page, int size) {
        Specification<Car> spec = matching(make, modelLike, year, sellerId, minPrice, maxPrice);
        if (page == null) {
            return new PageImpl<>(carRepository.findAll(spec));
        }
        if (page < 1 || size < 1) {
            throw ApiException.badRequest("Page and size must be at least 1.");
        }
        Sort newestFirst = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));
        return carRepository.findAll(spec, PageRequest.of(page - 1, Math.min(size, MAX_PAGE_SIZE), newestFirst));
    }

    private Specification<Car> matching(String make, String modelLike, Integer year, String sellerId,
                                        Double minPrice, Double maxPrice) {
        return (car, query, cb) -> {
            List<Predicate> filters = new ArrayList<>();
            if (!isBlank(make)) {
                filters.add(cb.equal(cb.lower(car.get("make")), make.toLowerCase(Locale.ROOT)));
            }
            if (!isBlank(modelLike)) {
                // Escape LIKE wildcards so the search text is matched literally.
                String text = modelLike.toLowerCase(Locale.ROOT)
                        .replace("!", "!!").replace("%", "!%").replace("_", "!_");
                filters.add(cb.like(cb.lower(car.get("model")), "%" + text + "%", '!'));
            }
            if (year != null) filters.add(cb.equal(car.get("year"), year));
            if (!isBlank(sellerId)) filters.add(cb.equal(car.get("sellerId"), sellerId));
            if (minPrice != null) filters.add(cb.greaterThanOrEqualTo(car.<Double>get("price"), minPrice));
            if (maxPrice != null) filters.add(cb.lessThanOrEqualTo(car.<Double>get("price"), maxPrice));
            return cb.and(filters.toArray(new Predicate[0]));
        };
    }

    public Car getCarById(String id) {
        return carRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Resource not found."));
    }

    /** POST /cars - requires auth; sellerId is always forced to the caller, never trusted from the body. */
    public Car createCar(CarRequest request, User authenticatedUser) {
        validateRequiredFields(request);

        Car car = new Car();
        car.setId("c" + UUID.randomUUID().toString().replace("-", "").substring(0, 20));
        applyFields(car, request);
        car.setSellerId(authenticatedUser.getId());
        car.setStatus(request.getStatus() != null ? request.getStatus() : "Available");
        car.setCreatedAt(request.getCreatedAt() != null ? request.getCreatedAt() : today());
        return carRepository.save(car);
    }

    /** PUT /cars/{id} - full replace of the editable fields; id/sellerId are preserved, not trusted from the body. */
    public Car replaceCar(String id, CarRequest request, User authenticatedUser) {
        Car car = requireOwnedCar(id, authenticatedUser);
        validateRequiredFields(request);
        applyFields(car, request);
        if (request.getStatus() != null) {
            car.setStatus(request.getStatus());
        }
        return carRepository.save(car);
    }

    /** PATCH /cars/{id} - partial update of only the fields present in the body. */
    public Car patchCar(String id, CarRequest request, User authenticatedUser) {
        Car car = requireOwnedCar(id, authenticatedUser);
        validateProvidedFields(request);

        if (request.getMake() != null) car.setMake(request.getMake());
        if (request.getModel() != null) car.setModel(request.getModel());
        if (request.getYear() != null) car.setYear(request.getYear());
        if (request.getPrice() != null) car.setPrice(request.getPrice());
        if (request.getMileage() != null) car.setMileage(request.getMileage());
        if (request.getFuelType() != null) car.setFuelType(request.getFuelType());
        if (request.getTransmission() != null) car.setTransmission(request.getTransmission());
        if (request.getColor() != null) car.setColor(request.getColor());
        if (request.getCondition() != null) car.setCondition(request.getCondition());
        if (request.getLocation() != null) car.setLocation(request.getLocation());
        if (request.getDescription() != null) car.setDescription(request.getDescription());
        if (request.getImage() != null) car.setImage(request.getImage());
        if (request.getStatus() != null) car.setStatus(request.getStatus());

        return carRepository.save(car);
    }

    public void deleteCar(String id, User authenticatedUser) {
        Car car = requireOwnedCar(id, authenticatedUser);
        carRepository.delete(car);
    }

    /** Equivalent of requireAuth + requireOwnership("cars", "sellerId") in server.js. */
    private Car requireOwnedCar(String id, User authenticatedUser) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Resource not found."));
        if (!car.getSellerId().equals(authenticatedUser.getId())) {
            throw ApiException.forbidden("You do not have permission to modify this resource.");
        }
        return car;
    }

    private void validateRequiredFields(CarRequest request) {
        if (isBlank(request.getMake())) throw ApiException.badRequest("Make is required.");
        if (isBlank(request.getModel())) throw ApiException.badRequest("Model is required.");
        if (request.getYear() == null) throw ApiException.badRequest("Year is required.");
        if (request.getPrice() == null) throw ApiException.badRequest("Price is required.");
        validateProvidedFields(request);
    }

    /** Value checks for whichever fields are present, shared by POST, PUT and PATCH. */
    private void validateProvidedFields(CarRequest request) {
        if (request.getMake() != null && request.getMake().isBlank()) {
            throw ApiException.badRequest("Make is required.");
        }
        if (request.getModel() != null && request.getModel().isBlank()) {
            throw ApiException.badRequest("Model is required.");
        }
        if (request.getYear() != null && (request.getYear() < 1900 || request.getYear() > 2100)) {
            throw ApiException.badRequest("Year must be a valid year.");
        }
        if (request.getPrice() != null && request.getPrice() < 0) throw ApiException.badRequest("Price cannot be negative.");
        if (request.getMileage() != null && request.getMileage() < 0) {
            throw ApiException.badRequest("Mileage cannot be negative.");
        }
    }

    private void applyFields(Car car, CarRequest request) {
        car.setMake(request.getMake());
        car.setModel(request.getModel());
        car.setYear(request.getYear());
        car.setPrice(request.getPrice());
        car.setMileage(request.getMileage());
        car.setFuelType(request.getFuelType());
        car.setTransmission(request.getTransmission());
        car.setColor(request.getColor());
        car.setCondition(request.getCondition());
        car.setLocation(request.getLocation());
        car.setDescription(request.getDescription());
        car.setImage(request.getImage());
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private String today() {
        return LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);
    }
}
