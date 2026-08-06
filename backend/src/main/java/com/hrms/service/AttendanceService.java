package com.hrms.service;

import com.hrms.entity.*;
import com.hrms.exception.HrmsException;
import com.hrms.repository.*;
import lombok.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.*;
import com.hrms.dto.response.EmployeeResponse;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditService auditService;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<AttendanceResponse> getAttendance(LocalDate date, Long departmentId, String status, String search, Long employeeId, int page, int size) {
        Attendance.AttendanceStatus attStatus = null;
        if (status != null && !status.isBlank()) {
            attStatus = Attendance.AttendanceStatus.valueOf(status.toUpperCase());
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by("attendanceDate").descending());
        return attendanceRepository.findWithFilters(date, departmentId, employeeId, attStatus, search, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public AttendanceResponse clockIn(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> HrmsException.notFound("Employee", employeeId));

        LocalDate today = LocalDate.now();
        Optional<Attendance> existing = attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, today);
        if (existing.isPresent() && existing.get().getClockIn() != null) {
            throw HrmsException.conflict("Already clocked in today");
        }

        LocalTime now = LocalTime.now();
        LocalTime lateThreshold = LocalTime.of(9, 15);
        boolean isLate = now.isAfter(lateThreshold);

        Attendance attendance = existing.orElseGet(() -> Attendance.builder()
                .employee(employee)
                .attendanceDate(today)
                .build());

        attendance.setClockIn(now);
        attendance.setLate(isLate);
        attendance.setStatus(isLate ? Attendance.AttendanceStatus.LATE : Attendance.AttendanceStatus.PRESENT);

        return toResponse(attendanceRepository.save(attendance));
    }

    @Transactional
    public AttendanceResponse clockOut(Long employeeId) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, today)
                .orElseThrow(() -> HrmsException.badRequest("No clock-in record found for today"));

        if (attendance.getClockOut() != null) {
            throw HrmsException.conflict("Already clocked out today");
        }

        LocalTime now = LocalTime.now();
        attendance.setClockOut(now);

        if (attendance.getClockIn() != null) {
            double hours = Duration.between(attendance.getClockIn(), now).toMinutes() / 60.0;
            attendance.setWorkingHours(Math.round(hours * 100.0) / 100.0);
            if (hours > 9) {
                attendance.setOvertimeHours(Math.round((hours - 8) * 100.0) / 100.0);
            }
        }

        return toResponse(attendanceRepository.save(attendance));
    }

    @Transactional
    public void bulkMarkAttendance(List<Long> employeeIds, LocalDate date, Attendance.AttendanceStatus status) {
        employeeIds.forEach(id -> {
            Employee emp = employeeRepository.findById(id)
                    .orElseThrow(() -> HrmsException.notFound("Employee", id));
            Attendance att = attendanceRepository.findByEmployeeIdAndAttendanceDate(id, date)
                    .orElseGet(() -> Attendance.builder().employee(emp).attendanceDate(date).build());
            att.setStatus(status);
            attendanceRepository.save(att);
        });
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getEmployeeAttendance(Long employeeId, LocalDate from, LocalDate to) {
        return attendanceRepository.findByEmployeeIdAndAttendanceDateBetween(employeeId, from, to)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Long> getTodayStats(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        LocalDate today = LocalDate.now();
        Map<String, Long> stats = new LinkedHashMap<>();

        if (user.getRole().getName() == Role.RoleName.ROLE_EMPLOYEE) {
            Employee emp = user.getEmployee();
            if (emp != null) {
                long isPresent = attendanceRepository.findByEmployeeIdAndAttendanceDate(emp.getId(), today)
                        .map(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT || a.getStatus() == Attendance.AttendanceStatus.LATE || a.getStatus() == Attendance.AttendanceStatus.HALF_DAY ? 1L : 0L)
                        .orElse(0L);
                stats.put("present", isPresent);
                stats.put("absent", isPresent == 0 ? 1L : 0L);
                stats.put("late", attendanceRepository.findByEmployeeIdAndAttendanceDate(emp.getId(), today).map(a -> a.isLate() ? 1L : 0L).orElse(0L));
                stats.put("onLeave", 0L);
                return stats;
            }
        }

        stats.put("present", attendanceRepository.countPresentOnDate(today));
        stats.put("absent", attendanceRepository.countAbsentOnDate(today));
        stats.put("late", attendanceRepository.countByAttendanceDateAndStatus(today, Attendance.AttendanceStatus.LATE));
        stats.put("onLeave", attendanceRepository.countByAttendanceDateAndStatus(today, Attendance.AttendanceStatus.ON_LEAVE));
        return stats;
    }

    public AttendanceResponse toResponse(Attendance a) {
        return new AttendanceResponse(
                a.getId(),
                a.getEmployee() != null ? EmployeeResponse.EmployeeSummary.builder()
                        .id(a.getEmployee().getId())
                        .fullName(a.getEmployee().getFullName())
                        .designation(a.getEmployee().getDesignation())
                        .profilePicture(a.getEmployee().getProfilePicture())
                        .build() : null,
                a.getAttendanceDate(),
                a.getClockIn(),
                a.getClockOut(),
                a.getWorkingHours(),
                a.getOvertimeHours(),
                a.getStatus(),
                a.isLate(),
                a.getRemarks()
        );
    }

    @lombok.Data @lombok.NoArgsConstructor @lombok.AllArgsConstructor
    public static class AttendanceResponse {
        private Long id;
        private EmployeeResponse.EmployeeSummary employee;
        private LocalDate attendanceDate;
        private LocalTime clockIn;
        private LocalTime clockOut;
        private Double workingHours;
        private Double overtimeHours;
        private Attendance.AttendanceStatus status;
        private boolean late;
        private String remarks;
    }


}
