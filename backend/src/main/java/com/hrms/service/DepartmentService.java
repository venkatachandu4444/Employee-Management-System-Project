package com.hrms.service;

import com.hrms.dto.request.DepartmentRequest;
import com.hrms.dto.response.*;
import com.hrms.entity.*;
import com.hrms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findByActiveTrue().stream()
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getDepartment(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        if (departmentRepository.existsByName(request.getName())) {
            throw com.hrms.exception.HrmsException.conflict("Department with name " + request.getName() + " already exists");
        }
        if (departmentRepository.existsByCode(request.getCode())) {
            throw com.hrms.exception.HrmsException.conflict("Department code " + request.getCode() + " is already in use");
        }

        Department dept = new Department();
        dept.setName(request.getName());
        dept.setCode(request.getCode().toUpperCase());
        dept.setDescription(request.getDescription());
        dept.setLocation(request.getLocation());
        dept.setBudget(request.getBudget());
        dept.setActive(true);

        if (request.getHeadId() != null) {
            dept.setHead(employeeRepository.findById(request.getHeadId())
                    .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("Employee", request.getHeadId())));
        }

        return toResponse(departmentRepository.save(dept));
    }

    @Transactional
    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        Department dept = findById(id);

        if (!dept.getName().equals(request.getName()) && departmentRepository.existsByName(request.getName())) {
            throw com.hrms.exception.HrmsException.conflict("Department name already in use");
        }

        dept.setName(request.getName());
        dept.setCode(request.getCode().toUpperCase());
        dept.setDescription(request.getDescription());
        dept.setLocation(request.getLocation());
        dept.setBudget(request.getBudget());

        if (request.getHeadId() != null) {
            dept.setHead(employeeRepository.findById(request.getHeadId())
                    .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("Employee", request.getHeadId())));
        } else {
            dept.setHead(null);
        }

        return toResponse(departmentRepository.save(dept));
    }

    @Transactional
    public void deleteDepartment(Long id) {
        Department dept = findById(id);
        long count = employeeRepository.countByDepartmentId(id);
        if (count > 0) {
            throw com.hrms.exception.HrmsException.conflict("Cannot delete department with " + count + " active employees");
        }
        dept.setActive(false);
        departmentRepository.save(dept);
    }

    private Department findById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> com.hrms.exception.HrmsException.notFound("Department", id));
    }

    public DepartmentResponse toResponse(Department d) {
        long empCount = employeeRepository.countByDepartmentId(d.getId());
        DepartmentResponse response = new DepartmentResponse();
        response.setId(d.getId());
        response.setName(d.getName());
        response.setCode(d.getCode());
        response.setDescription(d.getDescription());
        response.setLocation(d.getLocation());
        response.setBudget(d.getBudget());
        response.setActive(d.isActive());
        response.setEmployeeCount(empCount);
        response.setCreatedAt(d.getCreatedAt());
        response.setUpdatedAt(d.getUpdatedAt());
        if (d.getHead() != null) {
            EmployeeResponse.EmployeeSummary head = new EmployeeResponse.EmployeeSummary();
            head.setId(d.getHead().getId());
            head.setFullName(d.getHead().getFullName());
            head.setDesignation(d.getHead().getDesignation());
            head.setProfilePicture(d.getHead().getProfilePicture());
            response.setHead(head);
        }
        return response;
    }
}
