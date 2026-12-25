package com.estate;

import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

@RestController
@RequestMapping("/api/admin/enquiries")
public class AdminEnquiryController {
    public record EnquiryDetails(Long id, String reference, String customerName, String mobile,
            String email, String project, LocalDate visitDate, String visitTime, String message,
            LocalDate registeredDate) {}

    private final EnquiryRepository enquiries;
    public AdminEnquiryController(EnquiryRepository enquiries) { this.enquiries = enquiries; }

    private List<EnquiryDetails> inRange(LocalDate from, LocalDate to) {
        if (to.isBefore(from)) throw new ResponseStatusException(BAD_REQUEST, "End date must be on or after start date");
        var zone = ZoneId.of("Asia/Kolkata");
        var start = from.atStartOfDay(zone).toInstant();
        var end = to.plusDays(1).atStartOfDay(zone).toInstant();
        return enquiries.findByCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtDesc(start, end).stream()
                .map(e -> new EnquiryDetails(e.id, e.reference, e.fullName, e.mobile, e.email,
                        e.project.name, e.visitDate, e.visitTime == null ? "" : e.visitTime.toString(),
                        e.message, e.createdAt.atZone(ZoneId.of("Asia/Kolkata")).toLocalDate())).toList();
    }

    @GetMapping public List<EnquiryDetails> list(@RequestParam LocalDate from, @RequestParam LocalDate to) {
        return inRange(from, to);
    }

    @GetMapping("/export") public ResponseEntity<byte[]> export(@RequestParam LocalDate from, @RequestParam LocalDate to) throws IOException {
        try (var workbook = new XSSFWorkbook(); var out = new java.io.ByteArrayOutputStream()) {
            var sheet = workbook.createSheet("Customer registrations");
            String[] headers = {"Reference", "Customer name", "Mobile", "Email", "Property", "Requested visit date", "Requested visit time", "Message", "Registered date"};
            Row header = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) header.createCell(i).setCellValue(headers[i]);
            int rowIndex = 1;
            for (EnquiryDetails e : inRange(from, to)) {
                Row row = sheet.createRow(rowIndex++);
                String[] values = {e.reference(), e.customerName(), e.mobile(), e.email() == null ? "" : e.email(), e.project(),
                        e.visitDate() == null ? "" : e.visitDate().toString(), e.visitTime(), e.message() == null ? "" : e.message(), e.registeredDate().toString()};
                for (int i = 0; i < values.length; i++) row.createCell(i).setCellValue(values[i]);
            }
            for (int i = 0; i < headers.length; i++) sheet.autoSizeColumn(i);
            workbook.write(out);
            return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=customer-registrations.xlsx")
                    .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(out.toByteArray());
        }
    }
}
