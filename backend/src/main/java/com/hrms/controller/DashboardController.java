package com.hrms.controller;

import com.hrms.dto.response.ApiResponse;
import com.hrms.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Dashboard KPIs, charts, feeds")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    @Operation(summary = "Dashboard KPI statistics")
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> getStats(
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getStats(userDetails.getUsername())));
    }

    @GetMapping("/attendance-trend")
    @Operation(summary = "Attendance trend for last N days")
    public ResponseEntity<ApiResponse<List<DashboardService.AttendanceTrendPoint>>> getAttendanceTrend(
            @RequestParam(defaultValue = "30") int days,
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getAttendanceTrend(days, userDetails.getUsername())));
    }

    @GetMapping("/department-headcount")
    @Operation(summary = "Employee count per department")
    public ResponseEntity<ApiResponse<List<DashboardService.DeptHeadcount>>> getDeptHeadcount(
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getDepartmentHeadcount(userDetails.getUsername())));
    }

    @GetMapping("/recent-leaves")
    @Operation(summary = "Recent pending leave requests")
    public ResponseEntity<ApiResponse<?>> getRecentLeaves(
            @RequestParam(defaultValue = "5") int limit,
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getRecentLeaves(limit, userDetails.getUsername())));
    }
}
