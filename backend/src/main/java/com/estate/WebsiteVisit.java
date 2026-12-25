package com.estate;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"visit_date", "visitor_id"}))
public class WebsiteVisit {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(name="visit_date", nullable=false) public LocalDate visitDate;
    @Column(name="visitor_id", nullable=false, length=36) public String visitorId;
    protected WebsiteVisit() {}
    WebsiteVisit(LocalDate date, String visitorId) { this.visitDate=date; this.visitorId=visitorId; }
}
