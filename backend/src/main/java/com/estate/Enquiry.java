package com.estate;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"mobile", "project_id", "visitDate"}),
        indexes = @Index(name = "idx_enquiry_created_at", columnList = "created_at"))
public class Enquiry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, unique = true) public String reference;
    @ManyToOne(optional = false) @JoinColumn(name = "project_id") public Project project;
    @Column(nullable = false) public String fullName;
    @Column(nullable = false) public String mobile;
    public String email;
    @Column(length = 1000) public String message;
    public LocalDate visitDate;
    public LocalTime visitTime;
    public String status = "NEW";
    @Column(name = "created_at", nullable = false) public Instant createdAt = Instant.now();
}
