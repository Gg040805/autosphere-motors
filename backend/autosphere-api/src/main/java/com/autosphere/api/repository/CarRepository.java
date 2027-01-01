package com.autosphere.api.repository;

import com.autosphere.api.entity.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface CarRepository extends JpaRepository<Car, String>, JpaSpecificationExecutor<Car> {

    List<Car> findBySellerId(String sellerId);
}
