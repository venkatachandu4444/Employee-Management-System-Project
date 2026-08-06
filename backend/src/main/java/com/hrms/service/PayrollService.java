package com.hrms.service;

import com.hrms.dto.response.PayrollResponse;
import com.hrms.entity.Employee;
import com.hrms.entity.Payroll;
import com.hrms.entity.User;
import com.hrms.exception.HrmsException;
import com.hrms.repository.EmployeeRepository;
import com.hrms.repository.PayrollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional(readOnly = true)
    public Page<PayrollResponse> getAllPayrolls(Pageable pageable) {
        return payrollRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<PayrollResponse> getMyPayrolls(String email, Pageable pageable) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> HrmsException.notFound("Employee profile", email));
                
        return payrollRepository.findByEmployee(employee, pageable).map(this::mapToResponse);
    }

    @Transactional
    public void generatePayrollForMonth(String month, Integer year) {
        if (payrollRepository.existsByPeriodMonthAndPeriodYear(month, year)) {
            throw new IllegalStateException("Payroll for " + month + " " + year + " already generated");
        }

        List<Employee> activeEmployees = employeeRepository.findByStatus(Employee.EmployeeStatus.ACTIVE);
        
        for (Employee employee : activeEmployees) {
            BigDecimal baseSalary = employee.getSalary() != null ? employee.getSalary() : BigDecimal.ZERO;
            
            // Simple default calculation: 10% deductions, 0 bonus
            BigDecimal deductions = baseSalary.multiply(new BigDecimal("0.10"));
            BigDecimal netPay = baseSalary.subtract(deductions);

            Payroll payroll = Payroll.builder()
                    .employee(employee)
                    .periodMonth(month)
                    .periodYear(year)
                    .baseSalary(baseSalary)
                    .bonus(BigDecimal.ZERO)
                    .deductions(deductions)
                    .netPay(netPay)
                    .status(Payroll.PayrollStatus.PENDING)
                    .build();
                    
            payrollRepository.save(payroll);
        }
    }

    @Transactional
    public PayrollResponse markAsPaid(Long id) {
        Payroll payroll = payrollRepository.findById(id)
                .orElseThrow(() -> HrmsException.notFound("Payroll", id));
                
        payroll.setStatus(Payroll.PayrollStatus.PAID);
        payroll.setPaymentDate(LocalDate.now());
        
        Payroll updated = payrollRepository.save(payroll);
        return mapToResponse(updated);
    }

    private PayrollResponse mapToResponse(Payroll payroll) {
        return PayrollResponse.builder()
                .id(payroll.getId())
                .employeeId(payroll.getEmployee().getId())
                .employeeName(payroll.getEmployee().getFullName())
                .employeeCode(payroll.getEmployee().getEmployeeCode())
                .departmentName(payroll.getEmployee().getDepartment() != null ? 
                        payroll.getEmployee().getDepartment().getName() : null)
                .periodMonth(payroll.getPeriodMonth())
                .periodYear(payroll.getPeriodYear())
                .baseSalary(payroll.getBaseSalary())
                .bonus(payroll.getBonus())
                .deductions(payroll.getDeductions())
                .netPay(payroll.getNetPay())
                .status(payroll.getStatus().name())
                .paymentDate(payroll.getPaymentDate())
                .createdAt(payroll.getCreatedAt())
                .updatedAt(payroll.getUpdatedAt())
                .build();
    }
}
