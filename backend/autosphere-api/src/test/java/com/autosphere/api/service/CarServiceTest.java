package com.autosphere.api.service;

import com.autosphere.api.dto.CarRequest;
import com.autosphere.api.entity.Car;
import com.autosphere.api.entity.User;
import com.autosphere.api.exception.ApiException;
import com.autosphere.api.repository.CarRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * White-box tests for CarService: exercises the required-field validation,
 * the sellerId-forcing logic on create, and the ownership check on
 * update/delete (Task 3.1 - "Implement White Box Testing for the developed
 * API").
 */
@ExtendWith(MockitoExtension.class)
class CarServiceTest {

    @Mock
    private CarRepository carRepository;

    @InjectMocks
    private CarService carService;

    private User owner;
    private User otherUser;

    @BeforeEach
    void setUp() {
        owner = new User();
        owner.setId("u1");
        owner.setName("Dennis Lim");

        otherUser = new User();
        otherUser.setId("u2");
        otherUser.setName("Someone Else");
    }

    private CarRequest validCarRequest() {
        CarRequest request = new CarRequest();
        request.setMake("Honda");
        request.setModel("Civic");
        request.setYear(2021);
        request.setPrice(118000.0);
        request.setMileage(32000);
        return request;
    }

    @Test
    void createCar_forcesSellerIdToAuthenticatedUser_evenIfBodyContainsAnother() {
        CarRequest request = validCarRequest();
        request.setSellerId("u999"); // attempted spoof - must be ignored

        when(carRepository.save(any(Car.class))).thenAnswer(inv -> inv.getArgument(0));

        Car created = carService.createCar(request, owner);

        assertEquals("u1", created.getSellerId());
        assertEquals("Available", created.getStatus());
        assertNotNull(created.getId());
    }

    @Test
    void createCar_missingRequiredField_throws400() {
        CarRequest request = validCarRequest();
        request.setMake(null);

        ApiException ex = assertThrows(ApiException.class, () -> carService.createCar(request, owner));
        assertEquals(org.springframework.http.HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void createCar_negativePrice_throws400() {
        CarRequest request = validCarRequest();
        request.setPrice(-500.0);

        ApiException ex = assertThrows(ApiException.class, () -> carService.createCar(request, owner));
        assertEquals(org.springframework.http.HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    @SuppressWarnings("unchecked")
    void getCars_withPage_capsPageSize() {
        ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        when(carRepository.findAll(any(Specification.class), pageable.capture())).thenReturn(Page.empty());

        carService.getCars(null, null, null, null, null, null, 2, 500);

        assertEquals(1, pageable.getValue().getPageNumber());
        assertEquals(50, pageable.getValue().getPageSize());
    }

    @Test
    void getCars_pageZero_throws400() {
        ApiException ex = assertThrows(ApiException.class,
                () -> carService.getCars(null, null, null, null, null, null, 0, 12));
        assertEquals(org.springframework.http.HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void getCarById_notFound_throws404() {
        when(carRepository.findById("missing")).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class, () -> carService.getCarById("missing"));
        assertEquals(org.springframework.http.HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void deleteCar_byNonOwner_throws403() {
        Car existing = new Car();
        existing.setId("c1");
        existing.setSellerId("u1");
        when(carRepository.findById("c1")).thenReturn(Optional.of(existing));

        ApiException ex = assertThrows(ApiException.class, () -> carService.deleteCar("c1", otherUser));
        assertEquals(org.springframework.http.HttpStatus.FORBIDDEN, ex.getStatus());
        verify(carRepository, never()).delete(any(Car.class));
    }

    @Test
    void deleteCar_byOwner_succeeds() {
        Car existing = new Car();
        existing.setId("c1");
        existing.setSellerId("u1");
        when(carRepository.findById("c1")).thenReturn(Optional.of(existing));

        carService.deleteCar("c1", owner);

        verify(carRepository, times(1)).delete(existing);
    }

    @Test
    void patchCar_negativePrice_throws400() {
        Car existing = new Car();
        existing.setId("c1");
        existing.setSellerId("u1");
        when(carRepository.findById("c1")).thenReturn(Optional.of(existing));

        CarRequest patch = new CarRequest();
        patch.setPrice(-1.0);

        ApiException ex = assertThrows(ApiException.class, () -> carService.patchCar("c1", patch, owner));
        assertEquals(org.springframework.http.HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(carRepository, never()).save(any());
    }

    @Test
    void patchCar_onlyUpdatesProvidedFields() {
        Car existing = new Car();
        existing.setId("c1");
        existing.setSellerId("u1");
        existing.setMake("Honda");
        existing.setModel("Civic");
        existing.setPrice(100000.0);
        when(carRepository.findById("c1")).thenReturn(Optional.of(existing));
        when(carRepository.save(any(Car.class))).thenAnswer(inv -> inv.getArgument(0));

        CarRequest patch = new CarRequest();
        patch.setPrice(95000.0); // only price changes

        Car result = carService.patchCar("c1", patch, owner);

        assertEquals(95000.0, result.getPrice());
        assertEquals("Honda", result.getMake()); // untouched
        assertEquals("Civic", result.getModel()); // untouched
    }
}
