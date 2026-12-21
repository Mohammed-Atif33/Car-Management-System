package com.autohub.autohub.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.autohub.autohub.entity.City;
import com.autohub.autohub.repository.CityRepository;

@Service
public class CityService {
    private final CityRepository cityRepository;

    public CityService(CityRepository cityRepository) {
        this.cityRepository = cityRepository;
    }

    public List<City> getAllCities() {
        return cityRepository.findAll();
    }

    public City addCity(City city) {
        return cityRepository.save(city);
    }
}
