package com.hrms.controller;

import com.hrms.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
@Tag(name = "Reports", description = "Generate CSV reports for various modules")
public class ReportController {

    private final ReportService reportService;

    private ResponseEntity<byte[]> toCsvResponse(byte[] data, String filename) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", filename);
        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }

    @GetMapping("/employees")
    @PreAuthorize("hasAnyRole('HR', 'MANAGER')")
    @Operation(summary = "Export employee report")
    public ResponseEntity<byte[]> getEmployeeReport() {
        return toCsvResponse(reportService.generateEmployeeReport(), "employees_report.csv");
    }

    @GetMapping("/attendance")
    @PreAuthorize("hasAnyRole('HR', 'MANAGER')")
    @Operation(summary = "Export attendance report")
    public ResponseEntity<byte[]> getAttendanceReport() {
        return toCsvResponse(reportService.generateAttendanceReport(), "attendance_report.csv");
    }

    @GetMapping("/leaves")
    @PreAuthorize("hasAnyRole('HR', 'MANAGER')")
    @Operation(summary = "Export leaves report")
    public ResponseEntity<byte[]> getLeaveReport() {
        return toCsvResponse(reportService.generateLeaveReport(), "leaves_report.csv");
    }

    @GetMapping("/payroll")
    @PreAuthorize("hasAnyRole('HR')")
    @Operation(summary = "Export payroll report")
    public ResponseEntity<byte[]> getPayrollReport() {
        return toCsvResponse(reportService.generatePayrollReport(), "payroll_report.csv");
    }

    @GetMapping("/turnover")
    @PreAuthorize("hasAnyRole('HR', 'MANAGER')")
    @Operation(summary = "Export turnover report")
    public ResponseEntity<byte[]> getTurnoverReport() {
        return toCsvResponse(reportService.generateTurnoverReport(), "turnover_report.csv");
    }
}
