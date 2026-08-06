package com.hrms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.hrms.entity.LeaveRequest.LeaveStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class LeaveRequestResponse {

    private Long id;
    private EmployeeResponse.EmployeeSummary employee;
    private Long leaveTypeId;
    private String leaveTypeName;
    private String leaveTypeColor;
    private LocalDate fromDate;
    private LocalDate toDate;
    private int days;
    private String reason;
    private LeaveStatus status;
    private String rejectionReason;
    private Long approvedById;
    private String approvedByName;
    private LocalDateTime approvedAt;
    private LocalDateTime createdAt;
}
