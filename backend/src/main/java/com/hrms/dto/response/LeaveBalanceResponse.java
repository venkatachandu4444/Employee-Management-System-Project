package com.hrms.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class LeaveBalanceResponse {

    private Long id;
    private Long employeeId;
    private Long leaveTypeId;
    private String leaveTypeName;
    private String color;
    private int year;
    private int totalDays;
    private int usedDays;
    private int remainingDays;
}
