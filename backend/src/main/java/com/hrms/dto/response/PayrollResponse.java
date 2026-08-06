package com.hrms.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class PayrollResponse {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeCode;
    private String departmentName;
    
    private String periodMonth;
    private Integer periodYear;
    
    private BigDecimal baseSalary;
    private BigDecimal bonus;
    private BigDecimal deductions;
    private BigDecimal netPay;
    
    private String status;
    private LocalDate paymentDate;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
