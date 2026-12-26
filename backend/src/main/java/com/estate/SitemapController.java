
package com.estate;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SitemapController {

    private static final String SITE_URL =
            "https://golden-vista-properties.com";

    private final ProjectRepository projects;

    public SitemapController(ProjectRepository projects) {
        this.projects = projects;
    }

    @GetMapping(value = "/sitemap.xml",
            produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> generateSitemap() {

        StringBuilder xml = new StringBuilder();

        // Start XML document
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");

        xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">");

        // Homepage
        addUrl(xml, SITE_URL + "/", "weekly", "1.0");

        // All properties listing page
        addUrl(xml, SITE_URL + "/buy", "daily", "0.9");

        // Fetch active and available properties from MySQL
        List<Project> activeProjects =
                projects.findByActiveTrueAndAvailableTrueOrderByIdDesc();

        // Add individual property URLs
        for (Project project : activeProjects) {

            String propertyUrl =
                    SITE_URL + "/property/" + project.id;

            addUrl(xml, propertyUrl, "weekly", "0.8");
        }

        // Close XML document
        xml.append("</urlset>");

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_XML)
                .body(xml.toString());
    }

    // Add a URL to the sitemap
    private void addUrl(
            StringBuilder xml,
            String url,
            String changeFrequency,
            String priority) {

        xml.append("<url>");

        xml.append("<loc>")
                .append(url)
                .append("</loc>");

        xml.append("<changefreq>")
                .append(changeFrequency)
                .append("</changefreq>");

        xml.append("<priority>")
                .append(priority)
                .append("</priority>");

        xml.append("</url>");
    }
}
