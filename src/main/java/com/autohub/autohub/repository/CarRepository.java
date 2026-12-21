package com.autohub.autohub.repository;

import com.autohub.autohub.entity.Car;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CarRepository extends JpaRepository<Car, Long> {
    
    List<Car> findDistinctByCities_Id(Long cityId);
}
