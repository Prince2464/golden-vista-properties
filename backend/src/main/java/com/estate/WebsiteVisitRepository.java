package com.estate;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WebsiteVisitRepository extends JpaRepository<WebsiteVisit, Long> {
    boolean existsByVisitDateAndVisitorId(LocalDate visitDate, String visitorId);
    long countByVisitDateBetween(LocalDate from, LocalDate to);
}
