package com.estate;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ApiController {
    public record ProjectDto(Long id, String name, String category, String location, String mapUrl, long price, boolean priceNegotiable,
            int size, Double bedrooms, String description, String amenities, List<String> images) {
        static ProjectDto from(Project p) {
            return new ProjectDto(p.id, p.name, p.category, p.location, p.mapUrl, p.price, p.priceNegotiable, p.size,
                    p.bedrooms, p.description, p.amenities, p.images);
        }
    }

    public record EnquiryRequest(
            @NotNull Long projectId,
            @NotBlank @Size(max = 100) String fullName,
            @NotNull @Pattern(regexp = "[6-9]\\d{9}", message = "enter a 10-digit mobile number") String mobile,
            @Email String email,
            @Size(max = 1000) String message,
            @NotNull @FutureOrPresent LocalDate visitDate,
            @NotNull LocalTime visitTime) {}

    private final ProjectRepository projects;
    private final EnquiryRepository enquiries;

    public ApiController(ProjectRepository projects, EnquiryRepository enquiries) {
        this.projects = projects;
        this.enquiries = enquiries;
    }

    @GetMapping("/projects")
    public List<ProjectDto> all() {
        return projects.findByActiveTrueAndAvailableTrueOrderByIdDesc().stream().map(ProjectDto::from).toList();
    }

    @GetMapping("/projects/category/{category}")
    public List<ProjectDto> byCategory(@PathVariable String category) {
        return projects.findByCategoryAndActiveTrueAndAvailableTrueOrderByIdDesc(category.toUpperCase(Locale.ROOT))
                .stream().map(ProjectDto::from).toList();
    }

    @GetMapping("/projects/{id}")
    public ProjectDto one(@PathVariable Long id) {
        return ProjectDto.from(visible(id));
    }

    @PostMapping("/enquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> enquire(@Valid @RequestBody EnquiryRequest r) {
        Enquiry e = new Enquiry();
        e.reference = "ENQ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        e.project = visible(r.projectId());
        e.fullName = r.fullName().trim();
        e.mobile = r.mobile();
        e.email = r.email();
        e.message = r.message();
        e.visitDate = r.visitDate();
        e.visitTime = r.visitTime();
        enquiries.saveAndFlush(e);
        return Map.of("reference", e.reference);
    }

    private Project visible(Long id) {
        return projects.findById(id).filter(p -> p.active && p.available)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> invalid(MethodArgumentNotValidException ex) {
        var f = ex.getBindingResult().getFieldErrors().get(0);
        return Map.of("message", f.getField() + ": " + f.getDefaultMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Map<String, String> duplicate() {
        return Map.of("message", "You have already requested a visit to this project on that date.");
    }
}
