package com.hrms.dto.request;

import com.hrms.entity.Employee;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class EmployeeRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @Pattern(regexp = "^[+]?[0-9]{7,15}$", message = "Invalid phone number")
    private String phone;

    private LocalDate dateOfBirth;
    private Employee.Gender gender;
    private String nationality;
    private String bloodGroup;

    @NotNull(message = "Department is required")
    private Long departmentId;

    @NotBlank(message = "Designation is required")
    private String designation;

    private Employee.EmploymentType employmentType;
    private Long managerId;

    @NotNull(message = "Joining date is required")
    private LocalDate joiningDate;

    private LocalDate probationEndDate;

    @DecimalMin(value = "0.0", message = "Salary must be positive")
    private BigDecimal salary;

    private String salaryCurrency;
    private String workLocation;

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

    // User account
    private String password;
    private Long roleId;
}
