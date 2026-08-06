package com.hrms.repository;

import com.hrms.entity.Employee;
import com.hrms.entity.Employee.EmployeeStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(String email);
    Optional<Employee> findByEmployeeCode(String employeeCode);
    boolean existsByEmail(String email);
    boolean existsByEmployeeCode(String code);

    @Query("""
        SELECT e FROM Employee e
        LEFT JOIN e.department d
        LEFT JOIN e.manager m
        WHERE (:search IS NULL OR :search = '' OR
               LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(e.email) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(e.employeeCode) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:departmentId IS NULL OR d.id = :departmentId)
          AND (:status IS NULL OR e.status = :status)
          AND (:designation IS NULL OR :designation = '' OR LOWER(e.designation) LIKE LOWER(CONCAT('%', :designation, '%')))
        """)
    Page<Employee> findWithFilters(
            @Param("search") String search,
            @Param("departmentId") Long departmentId,
            @Param("status") EmployeeStatus status,
            @Param("designation") String designation,
            Pageable pageable
    );

    List<Employee> findByDepartmentId(Long departmentId);
    List<Employee> findByStatus(EmployeeStatus status);
    long countByStatus(EmployeeStatus status);
    long countByDepartmentId(Long departmentId);

    @Query("SELECT e FROM Employee e WHERE FUNCTION('MONTH', e.dateOfBirth) = :month AND FUNCTION('DAY', e.dateOfBirth) = :day")
    List<Employee> findByBirthday(@Param("month") int month, @Param("day") int day);

    @Query("SELECT e FROM Employee e WHERE e.joiningDate >= :from AND e.joiningDate <= :to")
    List<Employee> findJoinedBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT COUNT(e) FROM Employee e WHERE e.joiningDate >= :from AND e.joiningDate <= :to")
    long countJoinedBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("""
        SELECT e FROM Employee e
        WHERE LOWER(e.firstName) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(e.lastName) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(e.email) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(e.employeeCode) LIKE LOWER(CONCAT('%', :query, '%'))
        ORDER BY e.firstName
        LIMIT 10
        """)
    List<Employee> searchEmployees(@Param("query") String query);
}
