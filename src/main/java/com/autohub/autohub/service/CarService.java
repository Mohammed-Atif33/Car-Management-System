package com.autohub.autohub.service;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.autohub.autohub.entity.Car;
import com.autohub.autohub.entity.City;
import com.autohub.autohub.repository.CarRepository;
import com.autohub.autohub.repository.CityRepository;

import jakarta.transaction.Transactional;

@Service 
public class CarService {
    private final CarRepository carRepository;
    private final CityRepository cityRepository;

    public CarService(CarRepository carRepository , CityRepository cityRepository) {
        this.carRepository = carRepository;
        this.cityRepository = cityRepository;
    }

    public List<Car> getAllCars(){
        return carRepository.findAll();
    }

    public Car addCar(Car car){
        return carRepository.save(car);
    }

    public Optional<Car> getCarById(Long id){
        return carRepository.findById(id);
    }

    public void deleteCarById(Long id){
        carRepository.deleteById(id);
    }

    public Optional<Car> updateCar(Long id, Car updatedCar){
        return carRepository.findById(id).map(existingCar ->{
            existingCar.setName(updatedCar.getName());
            existingCar.setBrand(updatedCar.getBrand());
            existingCar.setPrice(updatedCar.getPrice());
            existingCar.setDescription(updatedCar.getDescription());
            existingCar.setStock(updatedCar.getStock());
            existingCar.setImageUrl(updatedCar.getImageUrl());
            existingCar.setCompanyUrl(updatedCar.getCompanyUrl());

            return carRepository.save(existingCar);
        });
    }

    @Transactional
    public Optional<Car> assignCitiesToCar(Long carId, List<Long> cityIds) {

        return carRepository.findById(carId).map(car -> {

            Set<Long> uniqueCityIds = new HashSet<>(cityIds);
            List<City> cities = cityRepository.findAllById(uniqueCityIds);

            if (cities.size() != uniqueCityIds.size()) {
                throw new IllegalArgumentException("Invalid city ID");
            }

            car.setCities(new HashSet<>(cities));
            return carRepository.save(car);
        });
    }

    public List<Car> getCarsByCity(Long cityId){
        return carRepository.findDistinctByCities_Id(cityId);
    }

}