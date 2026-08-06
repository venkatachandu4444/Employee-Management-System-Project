package com.hrms.dto.request;

import com.hrms.entity.Attendance.AttendanceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor
public class AttendanceRequest {

    @NotNull
    private Long employeeId;
    private LocalDate date;
    private String clockIn;
    private String clockOut;
    private AttendanceStatus status;
    private String remarks;
}
