package com.hrms.controller;

import com.hrms.dto.response.ApiResponse;
import com.hrms.entity.Attendance;
import com.hrms.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.*;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/attendance")
@RequiredArgsConstructor
@Tag(name = "Attendance", description = "Attendance tracking — clock in/out, reports")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping
    @Operation(summary = "Get attendance records with filters")
    public ResponseEntity<ApiResponse<Page<AttendanceService.AttendanceResponse>>> getAttendance(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long employeeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                attendanceService.getAttendance(date, departmentId, status, search, employeeId, page, size)
        ));
    }

    @PostMapping("/clock-in")
    @Operation(summary = "Clock in for current day")
    public ResponseEntity<ApiResponse<AttendanceService.AttendanceResponse>> clockIn(@RequestParam Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Clocked in successfully", attendanceService.clockIn(employeeId)));
    }

    @PostMapping("/clock-out")
    @Operation(summary = "Clock out for current day")
    public ResponseEntity<ApiResponse<AttendanceService.AttendanceResponse>> clockOut(@RequestParam Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Clocked out successfully", attendanceService.clockOut(employeeId)));
    }

    @PostMapping("/bulk-mark")
    @Operation(summary = "Bulk mark attendance for multiple employees")
    public ResponseEntity<ApiResponse<Void>> bulkMark(@RequestBody BulkMarkRequest request) {
        attendanceService.bulkMarkAttendance(request.getEmployeeIds(),
                request.getDate() != null ? request.getDate() : LocalDate.now(),
                request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Attendance marked for " + request.getEmployeeIds().size() + " employees"));
    }

    @GetMapping("/employee/{id}")
    @Operation(summary = "Get attendance history for an employee")
    public ResponseEntity<ApiResponse<List<AttendanceService.AttendanceResponse>>> getEmployeeAttendance(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getEmployeeAttendance(id, from, to)));
    }

    @GetMapping("/today/stats")
    @Operation(summary = "Today's attendance summary stats")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getTodayStats(
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getTodayStats(userDetails.getUsername())));
    }

    @Data static class BulkMarkRequest {
        private List<Long> employeeIds;
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        private LocalDate date;
        private Attendance.AttendanceStatus status;
    }
}
