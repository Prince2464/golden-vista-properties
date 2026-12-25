package com.estate;

import java.util.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(1)
public class SampleData implements CommandLineRunner {
    private final ProjectRepository repo;
    public SampleData(ProjectRepository repo) { this.repo = repo; }

    public void run(String... args) {
        if (repo.count() > 0) {
            // Convert the original demo plot's old total price to its requested per-square-foot rate.
            repo.findAll().stream().filter(p -> p.category.equals("LAND") && p.name.equals("Green Meadows") && p.price == 3500000)
                    .findFirst().ifPresent(p -> { p.price = 2000; repo.save(p); });
            addJiganiProjectIfMissing();
            addGreenAvenuesPlotsIfMissing();
            return;
        }
        add("Green Meadows", "LAND", "Devanahalli", 2000, 1200, null, "1500382017468-9049fed747ef");
        add("Palm Grove Villas", "VILLA", "Sarjapur Road", 24500000, 3200, 4, "1613490493576-7fde63acd811");
        add("Skyline Residences", "FLAT", "Whitefield", 9800000, 1450, 3, "1545324418-cc1a3fa10c00");
        add("Metro Trade Square", "COMMERCIAL", "Hebbal", 18000000, 2400, null, "1486406146926-c627a92ad1ab");
        addJiganiProjectIfMissing();
        addGreenAvenuesPlotsIfMissing();
    }

    private void addJiganiProjectIfMissing() {
        String name = "Jigani Premium Villas";
        Project p = repo.findAll().stream()
                .filter(project -> project.name.equals(name) || project.name.equals("Jigani Garden Plots"))
                .findFirst().orElseGet(Project::new);
        p.name = name;
        p.category = "VILLA";
        p.location = "Jigani, Bannerghatta Road, near SVYASA University";
        p.price = 16000000;
        p.size = 1200;
        p.bedrooms = 3.5;
        p.description = "Premium 3.5 BHK villas in a gated community at Jigani on Bannerghatta Road, near SVYASA University. Each villa offers approximately 1,200 sq ft of built-up area and is priced at ₹1.60 crore. The community features landscaped gardens, walking paths and family recreation spaces.";
        p.amenities = "Premium gated community, Landscaped gardens, Children's play area, Jogging and walking zone, Multipurpose hall, Senior citizen seating, Step garden, Outdoor multi-sport arena, Gazebos";
        p.images = new ArrayList<>(List.of(
                "/projects/jigani-villas-aerial-east.jpeg",
                "/projects/jigani-garden.jpeg",
                "/projects/jigani-villas-aerial-west.jpeg",
                "/projects/jigani-community-aerial.jpeg",
                "/projects/jigani-premium-villas-brochure.png"));
        repo.save(p);
    }

    private void addGreenAvenuesPlotsIfMissing() {
        String name = "Green Avenues Premium Residential Plots";
        if (repo.findAll().stream().anyMatch(project -> project.name.equals(name))) return;
        Project p = new Project();
        p.name = name;
        p.category = "LAND";
        p.location = "Jigani, Bannerghatta Road";
        p.price = 7300;
        p.priceNegotiable = true;
        p.size = 0; // Plot size was not provided.
        p.description = "Premium residential plots in a landscaped, gated community at Jigani on Bannerghatta Road. The supplied brochure highlights BMRDA and RERA approval, clear titles, landscaped green spaces, prime connectivity and membership at The Pride Club with 25+ lifestyle amenities. Listed at ₹7,300 per sq ft, negotiable. Please confirm plot dimensions and approval documents with the sales team.";
        p.amenities = "Swimming pool, Outdoor poolside lounge, Tennis and badminton courts, Fully equipped gym, Steam bath, Cricket practice net, Open park, Jogging track, Semi-circular amphitheatre, Multipurpose hall, Indoor and outdoor kids play area, Basketball court, The Pride Club membership, 25+ lifestyle amenities, 24/7 security, Landscaped gardens, Clear titles, BMRDA and RERA approved (as stated in supplied brochure)";
        p.images = new ArrayList<>(List.of(
                "/projects/green-avenues/green-avenues-overview.jpg",
                "/projects/green-avenues/green_avenues_page_7.jpg",
                "/projects/green-avenues/green_avenues_page_4.jpg",
                "/projects/green-avenues/green_avenues_page_6.jpg",
                "/projects/green-avenues/green_avenues_page_8.jpg",
                "/projects/green-avenues/green_avenues_page_10.jpg",
                "/projects/green-avenues/green_avenues_page_11.jpg"));
        repo.save(p);
    }

    private void add(String name, String cat, String loc, long price, int size, Integer beds, String cover) {
        Project p = new Project();
        p.name = name; p.category = cat; p.location = loc; p.price = price; p.size = size;
        p.bedrooms = beds == null ? null : beds.doubleValue();
        p.description = name + " is a sample listing in " + loc + " with wide roads and easy city access.";
        p.amenities = "24x7 security, Landscaped gardens, Water supply, Power backup";
        p.images = new ArrayList<>();
        for (String id : List.of(cover, "1600596542815-ffad4c1539a9", "1600585154340-be6161a56a0c", "1600607687939-ce8a6c25118c"))
            p.images.add("https://images.unsplash.com/photo-" + id + "?w=1200&q=75");
        repo.save(p);
    }
}
