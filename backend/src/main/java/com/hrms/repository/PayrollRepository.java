package com.hrms.repository;

import com.hrms.entity.Employee;
import com.hrms.entity.Payroll;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, Long> {
    Page<Payroll> findByEmployee(Employee employee, Pageable pageable);
    
    Optional<Payroll> findByEmployeeAndPeriodMonthAndPeriodYear(Employee employee, String periodMonth, Integer periodYear);
    
    boolean existsByPeriodMonthAndPeriodYear(String periodMonth, Integer periodYear);
}
