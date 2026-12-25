package com.estate;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByActiveTrueAndAvailableTrueOrderByIdDesc();
    List<Project> findByCategoryAndActiveTrueAndAvailableTrueOrderByIdDesc(String category);
}
