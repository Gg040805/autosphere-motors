package com.autosphere.api.controller;

import com.autosphere.api.dto.CarRequest;
import com.autosphere.api.entity.Car;
import com.autosphere.api.entity.User;
import com.autosphere.api.security.TokenService;
import com.autosphere.api.service.CarService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Preserves GET/POST/PUT/PATCH/DELETE /cars(/:id), same as
 * src/services/carService.js expects, including the make / model_like /
 * year / sellerId query parameters used by the search & filter page.
 */
@RestController
@RequestMapping("/cars")
public class CarController {

    private final CarService carService;
    private final TokenService tokenService;

    public CarController(CarService carService, TokenService tokenService) {
        this.carService = carService;
        this.tokenService = tokenService;
    }

    @GetMapping
    public ResponseEntity<List<Car>> getCars(
            @RequestParam(required = false) String make,
            @RequestParam(name = "model_like", required = false) String modelLike,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String sellerId,
            @RequestParam(name = "min_price", required = false) Double minPrice,
            @RequestParam(name = "max_price", required = false) Double maxPrice,
            @RequestParam(required = false) Integer page,
            @RequestParam(defaultValue = "12") int size) {
        Page<Car> result = carService.getCars(make, modelLike, year, sellerId, minPrice, maxPrice, page, size);
        return ResponseEntity.ok()
                .header("X-Total-Count", String.valueOf(result.getTotalElements()))
                .body(result.getContent());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Car> getCarById(@PathVariable String id) {
        return ResponseEntity.ok(carService.getCarById(id));
    }

    @PostMapping
    public ResponseEntity<Car> createCar(@RequestBody CarRequest request, HttpServletRequest httpRequest) {
        User authenticatedUser = tokenService.requireAuth(httpRequest.getHeader("Authorization"));
        Car created = carService.createCar(request, authenticatedUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Car> replaceCar(
            @PathVariable String id, @RequestBody CarRequest request, HttpServletRequest httpRequest) {
        User authenticatedUser = tokenService.requireAuth(httpRequest.getHeader("Authorization"));
        return ResponseEntity.ok(carService.replaceCar(id, request, authenticatedUser));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Car> patchCar(
            @PathVariable String id, @RequestBody CarRequest request, HttpServletRequest httpRequest) {
        User authenticatedUser = tokenService.requireAuth(httpRequest.getHeader("Authorization"));
        return ResponseEntity.ok(carService.patchCar(id, request, authenticatedUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCar(@PathVariable String id, HttpServletRequest httpRequest) {
        User authenticatedUser = tokenService.requireAuth(httpRequest.getHeader("Authorization"));
        carService.deleteCar(id, authenticatedUser);
        return ResponseEntity.noContent().build();
    }
}
