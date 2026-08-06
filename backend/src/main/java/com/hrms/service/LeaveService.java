package com.hrms.service;

import com.hrms.entity.*;
import com.hrms.exception.HrmsException;
import com.hrms.repository.*;
import lombok.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public Page<LeaveResponse> getLeaveRequests(String status, Long employeeId, Long departmentId, String search, int page, int size) {
        LeaveRequest.LeaveStatus leaveStatus = null;
        if (status != null && !status.isBlank()) {
            leaveStatus = LeaveRequest.LeaveStatus.valueOf(status.toUpperCase());
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return leaveRequestRepository.findWithFilters(leaveStatus, employeeId, departmentId, search, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public LeaveResponse applyLeave(LeaveRequest request) {
        Employee employee = employeeRepository.findById(request.getEmployee().getId())
                .orElseThrow(() -> HrmsException.notFound("Employee", request.getEmployee().getId()));

        LeaveType leaveType = leaveTypeRepository.findById(request.getLeaveType().getId())
                .orElseThrow(() -> HrmsException.notFound("LeaveType", request.getLeaveType().getId()));

        // Check if dates overlap with approved leaves
        long existing = leaveRequestRepository.countApprovedOnDate(employee.getId(), request.getFromDate());
        if (existing > 0) {
            throw HrmsException.conflict("You already have an approved leave on this date");
        }

        // Check balance
        int year = request.getFromDate().getYear();
        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeIdAndYear(employee.getId(), leaveType.getId(), year)
                .orElseGet(() -> {
                    LeaveBalance newBalance = LeaveBalance.builder()
                            .employee(employee)
                            .leaveType(leaveType)
                            .year(year)
                            .totalDays(leaveType.getDaysAllowed())
                            .usedDays(0)
                            .remainingDays(leaveType.getDaysAllowed())
                            .build();
                    return leaveBalanceRepository.save(newBalance);
                });

        if (balance.getRemainingDays() < request.getDays()) {
            throw HrmsException.badRequest("Insufficient leave balance. Available: " + balance.getRemainingDays() + " days");
        }

        LeaveRequest saved = leaveRequestRepository.save(request);

        notificationService.createNotification(
                employee.getUser(),
                "Leave Application Submitted",
                "Your leave request from " + request.getFromDate() + " to " + request.getToDate() + " has been submitted.",
                Notification.NotificationType.LEAVE,
                "/leaves/" + saved.getId()
        );

        auditService.log("LEAVE_APPLIED", "LeaveRequest", saved.getId(), employee.getFullName());
        return toResponse(saved);
    }

    @Transactional
    public LeaveResponse approveLeave(Long id, Long approverId) {
        LeaveRequest leave = findById(id);
        if (leave.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw HrmsException.badRequest("Only pending requests can be approved");
        }

        User approver = userRepository.findById(approverId)
                .orElseThrow(() -> HrmsException.notFound("User", approverId));

        leave.setStatus(LeaveRequest.LeaveStatus.APPROVED);
        leave.setApprovedBy(approver);
        leave.setApprovedAt(LocalDateTime.now());
        leaveRequestRepository.save(leave);

        // Deduct from balance
        int year = leave.getFromDate().getYear();
        leaveBalanceRepository.findByEmployeeIdAndLeaveTypeIdAndYear(
                leave.getEmployee().getId(), leave.getLeaveType().getId(), year
        ).ifPresent(balance -> {
            balance.setUsedDays(balance.getUsedDays() + leave.getDays());
            balance.setRemainingDays(balance.getTotalDays() - balance.getUsedDays());
            leaveBalanceRepository.save(balance);
        });

        if (leave.getEmployee().getUser() != null) {
            notificationService.createNotification(
                    leave.getEmployee().getUser(),
                    "Leave Approved",
                    "Your leave from " + leave.getFromDate() + " to " + leave.getToDate() + " has been approved.",
                    Notification.NotificationType.LEAVE,
                    "/leaves/" + id
            );
        }

        auditService.log("LEAVE_APPROVED", "LeaveRequest", id, leave.getEmployee().getFullName());
        return toResponse(leave);
    }

    @Transactional
    public LeaveResponse rejectLeave(Long id, Long rejectorId, String reason) {
        LeaveRequest leave = findById(id);
        if (leave.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw HrmsException.badRequest("Only pending requests can be rejected");
        }

        User rejector = userRepository.findById(rejectorId)
                .orElseThrow(() -> HrmsException.notFound("User", rejectorId));

        leave.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        leave.setApprovedBy(rejector);
        leave.setApprovedAt(LocalDateTime.now());
        leave.setRejectionReason(reason);
        leaveRequestRepository.save(leave);

        if (leave.getEmployee().getUser() != null) {
            notificationService.createNotification(
                    leave.getEmployee().getUser(),
                    "Leave Rejected",
                    "Your leave request has been rejected. Reason: " + reason,
                    Notification.NotificationType.LEAVE,
                    "/leaves/" + id
            );
        }

        auditService.log("LEAVE_REJECTED", "LeaveRequest", id, leave.getEmployee().getFullName());
        return toResponse(leave);
    }

    @Transactional(readOnly = true)
    public List<LeaveBalanceResponse> getLeaveBalance(Long employeeId) {
        int year = Year.now().getValue();
        return leaveBalanceRepository.findByEmployeeIdAndYear(employeeId, year)
                .stream().map(b -> new LeaveBalanceResponse(
                        b.getId(),
                        b.getLeaveType().getId(),
                        b.getLeaveType().getName(),
                        b.getLeaveType().getColor(),
                        b.getTotalDays(),
                        b.getUsedDays(),
                        b.getRemainingDays(),
                        b.getYear()
                )).toList();
    }

    @Transactional(readOnly = true)
    public List<LeaveType> getLeaveTypes() {
        return leaveTypeRepository.findByActiveTrue();
    }

    private LeaveRequest findById(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> HrmsException.notFound("LeaveRequest", id));
    }

    public LeaveResponse toResponse(LeaveRequest l) {
        return new LeaveResponse(
                l.getId(),
                l.getEmployee() != null ? com.hrms.dto.response.EmployeeResponse.EmployeeSummary.builder()
                        .id(l.getEmployee().getId())
                        .fullName(l.getEmployee().getFullName())
                        .designation(l.getEmployee().getDesignation())
                        .profilePicture(l.getEmployee().getProfilePicture())
                        .build() : null,
                l.getLeaveType() != null ? l.getLeaveType().getName() : null,
                l.getLeaveType() != null ? l.getLeaveType().getColor() : null,
                l.getFromDate(),
                l.getToDate(),
                l.getDays(),
                l.getReason(),
                l.getStatus(),
                l.getRejectionReason(),
                l.getApprovedBy() != null ? l.getApprovedBy().getFirstName() + " " + l.getApprovedBy().getLastName() : null,
                l.getApprovedAt(),
                l.getCreatedAt()
        );
    }

    @lombok.Data @lombok.AllArgsConstructor @lombok.NoArgsConstructor
    public static class LeaveResponse {
        private Long id;
        private com.hrms.dto.response.EmployeeResponse.EmployeeSummary employee;
        private String leaveTypeName;
        private String leaveTypeColor;
        private java.time.LocalDate fromDate;
        private java.time.LocalDate toDate;
        private Integer days;
        private String reason;
        private LeaveRequest.LeaveStatus status;
        private String rejectionReason;
        private String approvedByName;
        private LocalDateTime approvedAt;
        private LocalDateTime createdAt;
    }

    @lombok.Data @lombok.AllArgsConstructor @lombok.NoArgsConstructor
    public static class LeaveBalanceResponse {
        private Long id;
        private Long leaveTypeId;
        private String leaveTypeName;
        private String color;
        private Integer totalDays;
        private Integer usedDays;
        private Integer remainingDays;
        private Integer year;
    }
}
