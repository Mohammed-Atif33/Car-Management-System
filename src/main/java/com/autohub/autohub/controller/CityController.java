package com.autohub.autohub.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.autohub.autohub.entity.City;
import com.autohub.autohub.service.CityService;

@RestController
@RequestMapping("/api/cities")
public class CityController {
    
    private final CityService cityService;

    public CityController(CityService cityService){
        this.cityService = cityService;
    }

    @GetMapping
    public List<City> getAllCities() {
        return cityService.getAllCities();
    }

    @PostMapping
    public ResponseEntity<City> addCity(@RequestBody City city){
        City savedCity = cityService.addCity(city);
        return ResponseEntity.ok(savedCity);
    }
}
