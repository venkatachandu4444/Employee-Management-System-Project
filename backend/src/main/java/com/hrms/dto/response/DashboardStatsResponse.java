package com.hrms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardStatsResponse {

    private long totalEmployees;
    private long activeEmployees;
    private long presentToday;
    private long absentToday;
    private long onLeaveToday;
    private long lateToday;
    private long pendingLeaves;
    private long totalDepartments;
    private double attendanceRate;
    private List<EmployeeResponse.EmployeeSummary> todayBirthdays;
}
