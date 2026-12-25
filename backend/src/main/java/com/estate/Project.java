package com.estate;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(indexes = @Index(name = "idx_project_visibility_category", columnList = "active, available, category"))
public class Project {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false) public String name;
    @Column(nullable = false) public String category;
    public String location;
    @Column(length = 2000) public String mapUrl;
    public long price;
    public boolean priceNegotiable = false;
    public int size;
    public Double bedrooms;
    @Column(length = 2000) public String description;
    @Column(length = 2000) public String amenities;
    public boolean active = true;
    public boolean available = true;
    @ElementCollection(fetch = FetchType.EAGER) @OrderColumn public List<String> images;
}
