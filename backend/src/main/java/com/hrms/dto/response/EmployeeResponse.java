package com.hrms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.hrms.entity.Employee;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeResponse {
    private Long id;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private Employee.Gender gender;
    private String nationality;
    private String bloodGroup;
    private String profilePicture;

    private DepartmentSummary department;
    private String designation;
    private Employee.EmploymentType employmentType;
    private EmployeeSummary manager;
    private LocalDate joiningDate;
    private LocalDate probationEndDate;
    private BigDecimal salary;
    private String salaryCurrency;
    private String workLocation;
    private Employee.EmployeeStatus status;

    // Address
    private String streetAddress;
    private String city;
    private String state;
    private String country;
    private String zipCode;

    // Emergency Contact
    private String emergencyContactName;
    private String emergencyContactRelationship;
    private String emergencyContactPhone;
    private String emergencyContactEmail;

    private String skills;
    private String notes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DepartmentSummary {
        private Long id;
        private String name;
        private String code;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class EmployeeSummary {
        private Long id;
        private String fullName;
        private String designation;
        private String profilePicture;
    }
}
