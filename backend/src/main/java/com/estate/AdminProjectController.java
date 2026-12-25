package com.estate;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/projects")
public class AdminProjectController {
    public record ProjectInput(@NotBlank @Size(max=255) String name, @NotBlank String category,
            @NotBlank String location, @Size(max=2000) String mapUrl, @PositiveOrZero long price, @PositiveOrZero int size,
            Double bedrooms, @Size(max=2000) String description, @Size(max=2000) String amenities,
            List<String> images, Boolean active, Boolean available, Boolean priceNegotiable) {}
    private final ProjectRepository projects;
    AdminProjectController(ProjectRepository projects) { this.projects = projects; }

    @GetMapping public List<ApiController.ProjectDto> all() {
        return projects.findByActiveTrueAndAvailableTrueOrderByIdDesc().stream().map(ApiController.ProjectDto::from).toList();
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public ApiController.ProjectDto create(@Valid @RequestBody ProjectInput in) {
        Project p = new Project(); apply(p, in); return ApiController.ProjectDto.from(projects.save(p));
    }
    @PutMapping("/{id}") public ApiController.ProjectDto update(@PathVariable Long id, @Valid @RequestBody ProjectInput in) {
        Project p = projects.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        apply(p, in); return ApiController.ProjectDto.from(projects.save(p));
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) {
        Project p = projects.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        // Keep enquiry history intact; hide the project from public/admin active listings.
        p.active = false;
        p.available = false;
        projects.save(p);
    }
    private void apply(Project p, ProjectInput in) {
        p.name=in.name().trim(); p.category=in.category(); p.location=in.location().trim(); p.mapUrl=in.mapUrl()==null || in.mapUrl().isBlank() ? null : in.mapUrl().trim(); p.price=in.price(); p.size=in.size();
        p.priceNegotiable=in.priceNegotiable()!=null && in.priceNegotiable();
        p.bedrooms=in.bedrooms(); p.description=in.description(); p.amenities=in.amenities();
        // This entity is managed during updates; Hibernate needs a mutable collection
        // when it synchronizes the ElementCollection with its join table.
        p.images=in.images()==null ? new ArrayList<>() : new ArrayList<>(in.images().stream()
                .filter(s -> s!=null && !s.isBlank()).toList());
        p.active=in.active()==null || in.active(); p.available=in.available()==null || in.available();
    }
}
