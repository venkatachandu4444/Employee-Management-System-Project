package com.hrms.service;

import com.hrms.dto.request.EmployeeRequest;
import com.hrms.dto.response.EmployeeResponse;
import com.hrms.entity.*;
import com.hrms.exception.HrmsException;
import com.hrms.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.Year;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public Page<EmployeeResponse> getEmployees(String search, Long departmentId,
            String status, String designation, int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Employee.EmployeeStatus employeeStatus = null;
        if (status != null && !status.isBlank()) {
            try {
                employeeStatus = Employee.EmployeeStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw HrmsException.badRequest("Invalid status: " + status);
            }
        }

        return employeeRepository.findWithFilters(search, departmentId, employeeStatus, designation, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getEmployee(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public EmployeeResponse createEmployee(EmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw HrmsException.conflict("Employee with email " + request.getEmail() + " already exists");
        }

        Employee employee = new Employee();
        mapRequestToEmployee(request, employee);

        String code = generateEmployeeCode();
        employee.setEmployeeCode(code);

        Employee saved = employeeRepository.save(employee);

        // Create user account if password provided
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            createUserAccount(request, saved);
        }

        // Initialize leave balances
        initializeLeaveBalances(saved);

        auditService.log("EMPLOYEE_CREATED", "Employee", saved.getId(), saved.getFullName());
        return toResponse(saved);
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        Employee employee = findById(id);

        if (!employee.getEmail().equals(request.getEmail()) &&
                employeeRepository.existsByEmail(request.getEmail())) {
            throw HrmsException.conflict("Email " + request.getEmail() + " is already in use");
        }

        mapRequestToEmployee(request, employee);
        Employee saved = employeeRepository.save(employee);

        auditService.log("EMPLOYEE_UPDATED", "Employee", saved.getId(), saved.getFullName());
        return toResponse(saved);
    }

    @Transactional
    public void updateEmployeeStatus(Long id, String status) {
        Employee employee = findById(id);
        try {
            employee.setStatus(Employee.EmployeeStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw HrmsException.badRequest("Invalid status: " + status);
        }
        employeeRepository.save(employee);
        auditService.log("EMPLOYEE_STATUS_CHANGED", "Employee", id, status);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        Employee employee = findById(id);
        employeeRepository.delete(employee);
        auditService.log("EMPLOYEE_DELETED", "Employee", id, employee.getFullName());
    }

    @Transactional
    public String uploadProfilePicture(Long id, MultipartFile file) {
        Employee employee = findById(id);
        String url = fileStorageService.storeFile(file, "profiles");
        employee.setProfilePicture(url);
        employeeRepository.save(employee);
        return url;
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> searchEmployees(String query) {
        return employeeRepository.searchEmployees(query).stream()
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public byte[] exportEmployeesToCsv() {
        List<Employee> employees = employeeRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("FirstName,LastName,Email,Designation,Status\n");
        for (Employee e : employees) {
            sb.append(String.format("%s,%s,%s,%s,%s\n",
                    e.getFirstName() != null ? e.getFirstName() : "",
                    e.getLastName() != null ? e.getLastName() : "",
                    e.getEmail() != null ? e.getEmail() : "",
                    e.getDesignation() != null ? e.getDesignation() : "",
                    e.getStatus() != null ? e.getStatus() : ""));
        }
        return sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    @Transactional
    public void importEmployeesFromCsv(MultipartFile file) {
        try {
            String content = new String(file.getBytes(), java.nio.charset.StandardCharsets.UTF_8);
            String[] lines = content.split("\n");
            List<Employee> toSave = new java.util.ArrayList<>();
            // skip header
            for (int i = 1; i < lines.length; i++) {
                String line = lines[i].trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split(",");
                if (parts.length < 4) continue;
                
                Employee emp = new Employee();
                emp.setFirstName(parts[0]);
                emp.setLastName(parts[1]);
                emp.setEmail(parts[2]);
                emp.setDesignation(parts[3]);
                emp.setStatus(Employee.EmployeeStatus.ACTIVE);
                emp.setJoiningDate(java.time.LocalDate.now());
                emp.setEmployeeCode("EMP-CSV-" + System.currentTimeMillis() + "-" + i);
                toSave.add(emp);
            }
            employeeRepository.saveAll(toSave);
        } catch (Exception e) {
            throw com.hrms.exception.HrmsException.badRequest("Failed to import CSV: " + e.getMessage());
        }
    }

    // ─── Private Helpers ────────────────────────────────────────────────────────

    private Employee findById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> HrmsException.notFound("Employee", id));
    }

    private void mapRequestToEmployee(EmployeeRequest req, Employee emp) {
        emp.setFirstName(req.getFirstName());
        emp.setLastName(req.getLastName());
        emp.setEmail(req.getEmail());
        emp.setPhone(req.getPhone());
        emp.setDateOfBirth(req.getDateOfBirth());
        emp.setGender(req.getGender());
        emp.setNationality(req.getNationality());
        emp.setBloodGroup(req.getBloodGroup());
        emp.setDesignation(req.getDesignation());
        emp.setEmploymentType(req.getEmploymentType() != null ? req.getEmploymentType() : Employee.EmploymentType.FULL_TIME);
        emp.setJoiningDate(req.getJoiningDate());
        emp.setProbationEndDate(req.getProbationEndDate());
        emp.setSalary(req.getSalary());
        emp.setSalaryCurrency(req.getSalaryCurrency() != null ? req.getSalaryCurrency() : "USD");
        emp.setWorkLocation(req.getWorkLocation());
        emp.setStreetAddress(req.getStreetAddress());
        emp.setCity(req.getCity());
        emp.setState(req.getState());
        emp.setCountry(req.getCountry());
        emp.setZipCode(req.getZipCode());
        emp.setEmergencyContactName(req.getEmergencyContactName());
        emp.setEmergencyContactRelationship(req.getEmergencyContactRelationship());
        emp.setEmergencyContactPhone(req.getEmergencyContactPhone());
        emp.setEmergencyContactEmail(req.getEmergencyContactEmail());
        emp.setSkills(req.getSkills());
        emp.setNotes(req.getNotes());

        if (req.getDepartmentId() != null) {
            emp.setDepartment(departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> HrmsException.notFound("Department", req.getDepartmentId())));
        }

        if (req.getManagerId() != null) {
            emp.setManager(employeeRepository.findById(req.getManagerId())
                    .orElseThrow(() -> HrmsException.notFound("Manager", req.getManagerId())));
        }
    }

    private void createUserAccount(EmployeeRequest request, Employee employee) {
        Role role = roleRepository.findByName(Role.RoleName.ROLE_EMPLOYEE)
                .orElseThrow(() -> HrmsException.notFound("Role", "EMPLOYEE"));

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setRole(role);
        user.setEnabled(true);

        user = userRepository.save(user);
        employee.setUser(user);
        employeeRepository.save(employee);
    }

    private void initializeLeaveBalances(Employee employee) {
        int currentYear = Year.now().getValue();
        leaveTypeRepository.findByActiveTrue().forEach(leaveType -> {
            LeaveBalance balance = LeaveBalance.builder()
                    .employee(employee)
                    .leaveType(leaveType)
                    .year(currentYear)
                    .totalDays(leaveType.getDaysAllowed())
                    .usedDays(0)
                    .remainingDays(leaveType.getDaysAllowed())
                    .build();
            leaveBalanceRepository.save(balance);
        });
    }

    private String generateEmployeeCode() {
        long count = employeeRepository.count() + 1;
        return String.format("EMP%04d", count);
    }

    public EmployeeResponse toResponse(Employee e) {
        if (e == null) return null;
        return EmployeeResponse.builder()
                .id(e.getId())
                .employeeCode(e.getEmployeeCode())
                .firstName(e.getFirstName())
                .lastName(e.getLastName())
                .fullName(e.getFullName())
                .email(e.getEmail())
                .phone(e.getPhone())
                .dateOfBirth(e.getDateOfBirth())
                .gender(e.getGender())
                .nationality(e.getNationality())
                .bloodGroup(e.getBloodGroup())
                .profilePicture(e.getProfilePicture())
                .department(e.getDepartment() != null ? EmployeeResponse.DepartmentSummary.builder()
                        .id(e.getDepartment().getId())
                        .name(e.getDepartment().getName())
                        .code(e.getDepartment().getCode())
                        .build() : null)
                .designation(e.getDesignation())
                .employmentType(e.getEmploymentType())
                .manager(e.getManager() != null ? EmployeeResponse.EmployeeSummary.builder()
                        .id(e.getManager().getId())
                        .fullName(e.getManager().getFullName())
                        .designation(e.getManager().getDesignation())
                        .profilePicture(e.getManager().getProfilePicture())
                        .build() : null)
                .joiningDate(e.getJoiningDate())
                .probationEndDate(e.getProbationEndDate())
                .salary(e.getSalary())
                .salaryCurrency(e.getSalaryCurrency())
                .workLocation(e.getWorkLocation())
                .status(e.getStatus())
                .streetAddress(e.getStreetAddress())
                .city(e.getCity())
                .state(e.getState())
                .country(e.getCountry())
                .zipCode(e.getZipCode())
                .emergencyContactName(e.getEmergencyContactName())
                .emergencyContactRelationship(e.getEmergencyContactRelationship())
                .emergencyContactPhone(e.getEmergencyContactPhone())
                .emergencyContactEmail(e.getEmergencyContactEmail())
                .skills(e.getSkills())
                .notes(e.getNotes())
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .build();
    }
}
