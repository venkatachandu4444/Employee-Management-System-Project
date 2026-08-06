package com.hrms.controller;

import com.hrms.dto.request.EmployeeRequest;
import com.hrms.dto.response.ApiResponse;
import com.hrms.dto.response.EmployeeResponse;
import com.hrms.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/employees")
@RequiredArgsConstructor
@Tag(name = "Employees", description = "Employee CRUD, search, profile management")
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    @Operation(summary = "List employees with pagination, filtering, and sorting")
    public ResponseEntity<ApiResponse<Page<EmployeeResponse>>> getEmployees(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String designation,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                employeeService.getEmployees(search, departmentId, status, designation, page, size, sortBy, sortDir)
        ));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get employee by ID")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(employeeService.getEmployee(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('HR')")
    @Operation(summary = "Create new employee")
    public ResponseEntity<ApiResponse<EmployeeResponse>> createEmployee(@Valid @RequestBody EmployeeRequest request) {
        EmployeeResponse created = employeeService.createEmployee(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Employee created successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('HR')")
    @Operation(summary = "Update employee")
    public ResponseEntity<ApiResponse<EmployeeResponse>> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Employee updated successfully", employeeService.updateEmployee(id, request)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('HR')")
    @Operation(summary = "Update employee status")
    public ResponseEntity<ApiResponse<Void>> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        employeeService.updateEmployeeStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Status updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('HR')")
    @Operation(summary = "Delete employee")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok(ApiResponse.success("Employee deleted successfully"));
    }

    @PostMapping("/{id}/profile-picture")
    @Operation(summary = "Upload employee profile picture")
    public ResponseEntity<ApiResponse<String>> uploadProfilePicture(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        String url = employeeService.uploadProfilePicture(id, file);
        return ResponseEntity.ok(ApiResponse.success("Profile picture uploaded", url));
    }

    @GetMapping("/search")
    @Operation(summary = "Search employees (real-time, returns top 10)")
    public ResponseEntity<ApiResponse<List<EmployeeResponse>>> search(@RequestParam String q) {
        return ResponseEntity.ok(ApiResponse.success(employeeService.searchEmployees(q)));
    }

    @GetMapping("/export")
    @Operation(summary = "Export all employees to CSV")
    public ResponseEntity<byte[]> exportEmployees() {
        byte[] csvData = employeeService.exportEmployeesToCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "employees.csv");
        return new ResponseEntity<>(csvData, headers, HttpStatus.OK);
    }

    @PostMapping("/import")
    @PreAuthorize("hasAnyRole('HR')")
    @Operation(summary = "Import employees from CSV")
    public ResponseEntity<ApiResponse<Void>> importEmployees(@RequestParam("file") MultipartFile file) {
        employeeService.importEmployeesFromCsv(file);
        return ResponseEntity.ok(ApiResponse.success("Employees imported successfully"));
    }
}
