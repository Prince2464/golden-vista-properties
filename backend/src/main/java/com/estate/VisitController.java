package com.estate;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.bind.annotation.*;

@RestController
public class VisitController {
    public record VisitInput(@NotBlank @Size(max=36) String visitorId) {}
    public record DailyCount(LocalDate date, long visitors) {}
    public record VisitorRange(LocalDate from, LocalDate to, long visitors) {}
    private static final ZoneId SITE_ZONE = ZoneId.of("Asia/Kolkata");
    private final WebsiteVisitRepository visits;
    VisitController(WebsiteVisitRepository visits) { this.visits=visits; }

    @PostMapping("/api/visits") public void record(@Valid @RequestBody VisitInput input) {
        LocalDate today=LocalDate.now(SITE_ZONE);
        if (visits.existsByVisitDateAndVisitorId(today, input.visitorId())) return;
        try { visits.save(new WebsiteVisit(today, input.visitorId())); }
        catch (DataIntegrityViolationException ignored) { /* A concurrent page load already recorded this browser today. */ }
    }

    @GetMapping("/api/admin/visits") public List<DailyCount> dailyCounts() {
        Map<LocalDate, Long> counts=new TreeMap<>(Comparator.reverseOrder());
        visits.findAll().forEach(v -> counts.merge(v.visitDate, 1L, Long::sum));
        return counts.entrySet().stream().map(e -> new DailyCount(e.getKey(), e.getValue())).toList();
    }

    @GetMapping("/api/admin/visits/range") public VisitorRange visitorsInRange(
            @RequestParam LocalDate from, @RequestParam LocalDate to) {
        if (to.isBefore(from)) throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.BAD_REQUEST, "End date must be on or after start date");
        long total = visits.countByVisitDateBetween(from, to);
        return new VisitorRange(from, to, total);
    }

    @DeleteMapping("/api/admin/visits") public void reset() { visits.deleteAllInBatch(); }
}
