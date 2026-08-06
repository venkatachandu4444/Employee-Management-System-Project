package com.hrms.controller;

import com.hrms.dto.response.ApiResponse;
import com.hrms.entity.*;
import com.hrms.repository.UserRepository;
import com.hrms.service.LeaveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.*;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/leaves")
@RequiredArgsConstructor
@Tag(name = "Leave Management", description = "Leave apply, approve, reject, balance")
public class LeaveController {

    private final LeaveService leaveService;
    private final UserRepository userRepository;
    private final com.hrms.repository.EmployeeRepository employeeRepository;
    private final com.hrms.repository.LeaveTypeRepository leaveTypeRepository;

    @GetMapping
    @Operation(summary = "Get leave requests with filters")
    public ResponseEntity<ApiResponse<Page<LeaveService.LeaveResponse>>> getLeaves(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                leaveService.getLeaveRequests(status, employeeId, departmentId, search, page, size)
        ));
    }

    @PostMapping
    @Operation(summary = "Apply for leave")
    public ResponseEntity<ApiResponse<LeaveService.LeaveResponse>> applyLeave(
            @RequestBody ApplyLeaveRequest req) {
        Employee employee = employeeRepository.findById(req.getEmployeeId())
                .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("Employee", req.getEmployeeId()));
        LeaveType leaveType = leaveTypeRepository.findById(req.getLeaveTypeId())
                .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("LeaveType", req.getLeaveTypeId()));

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .leaveType(leaveType)
                .fromDate(req.getFromDate())
                .toDate(req.getToDate())
                .days(req.getDays())
                .reason(req.getReason())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Leave application submitted", leaveService.applyLeave(leaveRequest)));
    }

    @PutMapping("/{id}/approve")
    @Operation(summary = "Approve a pending leave request")
    public ResponseEntity<ApiResponse<LeaveService.LeaveResponse>> approveLeave(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("User", userDetails.getUsername()));
        return ResponseEntity.ok(ApiResponse.success("Leave approved", leaveService.approveLeave(id, user.getId())));
    }

    @PutMapping("/{id}/reject")
    @Operation(summary = "Reject a pending leave request")
    public ResponseEntity<ApiResponse<LeaveService.LeaveResponse>> rejectLeave(
            @PathVariable Long id,
            @RequestBody RejectRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("User", userDetails.getUsername()));
        return ResponseEntity.ok(ApiResponse.success("Leave rejected", leaveService.rejectLeave(id, user.getId(), req.getReason())));
    }

    @GetMapping("/balance/{employeeId}")
    @Operation(summary = "Get leave balance for an employee")
    public ResponseEntity<ApiResponse<List<LeaveService.LeaveBalanceResponse>>> getLeaveBalance(@PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getLeaveBalance(employeeId)));
    }

    @GetMapping("/types")
    @Operation(summary = "Get all active leave types")
    public ResponseEntity<ApiResponse<List<LeaveType>>> getLeaveTypes() {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getLeaveTypes()));
    }

    @Data static class ApplyLeaveRequest {
        private Long employeeId;
        private Long leaveTypeId;
        private LocalDate fromDate;
        private LocalDate toDate;
        private Integer days;
        @jakarta.validation.constraints.NotBlank private String reason;
    }

    @Data static class RejectRequest {
        private String reason;
    }
}
