package com.autohub.autohub.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.autohub.autohub.entity.Car;
import com.autohub.autohub.service.CarService;

@RestController
@RequestMapping("/api/cars")
public class CarController {
    
    private final CarService carService;

    public CarController(CarService carService) {
        this.carService = carService;
    }

    @GetMapping
    public List<Car> getAllCars() {
        return carService.getAllCars(); // returning 200 status by default
    }

    @GetMapping("/{id}")
    public ResponseEntity<Car> getCarById(@PathVariable Long id){
        return ResponseEntity.of(carService.getCarById(id)); // returning 200 status if found, 404 if not found
    }

    @PostMapping
    public ResponseEntity<Car> addCar(@RequestBody Car car){
        Car savedCar = carService.addCar(car);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCar); // returning 201 status 
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCarById(@PathVariable Long id){
        carService.deleteCarById(id);
        return ResponseEntity.noContent().build(); // returning 204 status
    }

    @PutMapping("/{id}")
    public ResponseEntity<Car> updateCar(@PathVariable Long id, @RequestBody Car updateCar){
        return ResponseEntity.of(carService.updateCar(id, updateCar)); // returning 200 status if updated, 404 if not found
    }

    @PutMapping("/{id}/cities")
    public ResponseEntity<Car> assignCitiesToCar(@PathVariable Long id, @RequestBody List<Long> cityIds) {
        return ResponseEntity.of(carService.assignCitiesToCar(id, cityIds)); // returning 200 status if updated, 404 if not found
    }

    @GetMapping("/city/{cityId}")
    public List<Car> getCarsByCity(@PathVariable Long cityId){
        return carService.getCarsByCity(cityId);  
    }

}
