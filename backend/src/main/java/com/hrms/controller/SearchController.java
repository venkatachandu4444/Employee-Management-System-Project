package com.hrms.controller;

import com.hrms.dto.response.ApiResponse;
import com.hrms.service.EmployeeService;
import com.hrms.service.DepartmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/search")
@RequiredArgsConstructor
@Tag(name = "Search", description = "Global search across employees and departments")
public class SearchController {

    private final EmployeeService employeeService;
    private final DepartmentService departmentService;
    private final com.hrms.repository.DepartmentRepository departmentRepository;

    @GetMapping
    @Operation(summary = "Global search returning employees, departments")
    public ResponseEntity<ApiResponse<Map<String, Object>>> search(@RequestParam String q) {
        if (q == null || q.trim().length() < 2) {
            return ResponseEntity.ok(ApiResponse.success(Map.of("employees", List.of(), "departments", List.of())));
        }

        Map<String, Object> results = new LinkedHashMap<>();
        results.put("employees", employeeService.searchEmployees(q.trim()));
        results.put("departments", departmentRepository.searchDepartments(q.trim())
                .stream().map(departmentService::toResponse).toList());
        return ResponseEntity.ok(ApiResponse.success(results));
    }
}
