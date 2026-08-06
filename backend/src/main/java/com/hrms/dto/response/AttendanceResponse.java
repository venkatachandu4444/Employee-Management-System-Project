package com.hrms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.hrms.entity.Attendance.AttendanceStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AttendanceResponse {

    private Long id;
    private Long employeeId;
    private EmployeeResponse.EmployeeSummary employee;
    private LocalDate attendanceDate;
    private LocalTime clockIn;
    private LocalTime clockOut;
    private Double workingHours;
    private Double overtimeHours;
    private AttendanceStatus status;
    private boolean late;
    private String remarks;
}
