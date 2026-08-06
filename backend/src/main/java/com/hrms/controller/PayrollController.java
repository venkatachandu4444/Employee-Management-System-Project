package com.hrms.controller;

import com.hrms.dto.response.ApiResponse;
import com.hrms.dto.response.PayrollResponse;
import com.hrms.service.PayrollService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payroll")
@RequiredArgsConstructor
public class PayrollController {

    private final PayrollService payrollService;

    @GetMapping
    @PreAuthorize("hasAnyRole('HR', 'MANAGER')")
    public ResponseEntity<ApiResponse<Page<PayrollResponse>>> getAllPayrolls(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(payrollService.getAllPayrolls(pageable)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<ApiResponse<Page<PayrollResponse>>> getMyPayrolls(Authentication authentication, Pageable pageable) {
        String email = authentication.getName();
        return ResponseEntity.ok(ApiResponse.success(payrollService.getMyPayrolls(email, pageable)));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<ApiResponse<Void>> generatePayroll(
            @RequestParam String month,
            @RequestParam Integer year) {
        payrollService.generatePayrollForMonth(month, year);
        return ResponseEntity.ok(ApiResponse.success("Payroll generated successfully", null));
    }

    @PutMapping("/{id}/pay")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<ApiResponse<PayrollResponse>> markAsPaid(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Payroll marked as paid", payrollService.markAsPaid(id)));
    }
}
