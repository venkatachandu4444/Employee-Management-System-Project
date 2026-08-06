package com.hrms.service;

import com.hrms.entity.*;
import com.hrms.repository.*;
import lombok.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getStats(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Role.RoleName role = user.getRole().getName();
        LocalDate today = LocalDate.now();

        Map<String, Object> stats = new HashMap<>();

        if (role == Role.RoleName.ROLE_EMPLOYEE) {
            Employee emp = user.getEmployee();
            if (emp != null) {
                boolean isPresent = attendanceRepository.findByEmployeeIdAndAttendanceDate(emp.getId(), today)
                        .map(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT || 
                                  a.getStatus() == Attendance.AttendanceStatus.LATE ||
                                  a.getStatus() == Attendance.AttendanceStatus.HALF_DAY)
                        .orElse(false);
                stats.put("presentToday", isPresent ? 1 : 0);

                int leavesTaken = leaveBalanceRepository.findByEmployeeIdAndYear(emp.getId(), today.getYear())
                        .stream().mapToInt(LeaveBalance::getUsedDays).sum();
                stats.put("totalLeavesTaken", leavesTaken);

                stats.put("pendingLeaves", leaveRequestRepository.findByEmployeeIdOrderByCreatedAtDesc(emp.getId())
                        .stream().filter(l -> l.getStatus() == LeaveRequest.LeaveStatus.PENDING).count());
            }
        } else if (role == Role.RoleName.ROLE_MANAGER) {
            Employee manager = user.getEmployee();
            Long deptId = (manager != null && manager.getDepartment() != null) ? manager.getDepartment().getId() : null;
            if (deptId != null) {
                stats.put("totalEmployees", employeeRepository.countByDepartmentId(deptId));
                stats.put("presentToday", attendanceRepository.countPresentOnDate(today)); // Need dept filter ideally
                stats.put("absentToday", attendanceRepository.countAbsentOnDate(today));
                stats.put("pendingLeaves", leaveRequestRepository.findWithFilters(LeaveRequest.LeaveStatus.PENDING, null, deptId, null, PageRequest.of(0, 100)).getTotalElements());
            }
        } else {
            // Admin / HR
            stats.put("totalEmployees", employeeRepository.countByStatus(Employee.EmployeeStatus.ACTIVE));
            stats.put("presentToday", attendanceRepository.countPresentOnDate(today));
            stats.put("absentToday", attendanceRepository.countAbsentOnDate(today));
            stats.put("onLeaveToday", leaveRequestRepository.countAllApprovedOnDate(today));
            stats.put("pendingLeaves", leaveRequestRepository.countByStatus(LeaveRequest.LeaveStatus.PENDING));
            stats.put("totalDepartments", departmentRepository.count());

            List<EmployeeBirthday> todayBirthdays = employeeRepository
                    .findByBirthday(today.getMonthValue(), today.getDayOfMonth())
                    .stream()
                    .map(e -> new EmployeeBirthday(e.getId(), e.getFullName(), e.getProfilePicture(), e.getDesignation()))
                    .toList();
            stats.put("todayBirthdays", todayBirthdays);
        }
        
        return stats;
    }

    @Transactional(readOnly = true)
    public List<AttendanceTrendPoint> getAttendanceTrend(int days, String email) {
        LocalDate to = LocalDate.now();
        LocalDate from = to.minusDays(days);
        return attendanceRepository.getAttendanceTrend(from, to)
                .stream()
                .map(row -> new AttendanceTrendPoint(row[0].toString(), ((Number) row[1]).longValue()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DeptHeadcount> getDepartmentHeadcount(String email) {
        return departmentRepository.findByActiveTrue().stream()
                .map(d -> new DeptHeadcount(
                        d.getName(),
                        employeeRepository.countByDepartmentId(d.getId())
                )).toList();
    }

    @Transactional(readOnly = true)
    public List<?> getRecentLeaves(int limit, String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Role.RoleName role = user.getRole().getName();
        
        List<LeaveRequest> requests;
        if (role == Role.RoleName.ROLE_EMPLOYEE) {
            Employee emp = user.getEmployee();
            requests = emp != null ? leaveRequestRepository.findByEmployeeIdOrderByCreatedAtDesc(emp.getId()) : List.of();
        } else if (role == Role.RoleName.ROLE_MANAGER) {
            Employee manager = user.getEmployee();
            Long deptId = (manager != null && manager.getDepartment() != null) ? manager.getDepartment().getId() : null;
            requests = deptId != null ? leaveRequestRepository.findWithFilters(LeaveRequest.LeaveStatus.PENDING, null, deptId, null, PageRequest.of(0, limit)).getContent() : List.of();
        } else {
            requests = leaveRequestRepository.findRecentPending(PageRequest.of(0, limit));
        }

        return requests.stream().map(this::mapToLeaveResponse).toList();
    }

    private Map<String, Object> mapToLeaveResponse(LeaveRequest l) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", l.getId());
        
        if (l.getEmployee() != null) {
            Map<String, Object> emp = new HashMap<>();
            emp.put("id", l.getEmployee().getId());
            emp.put("fullName", l.getEmployee().getFullName());
            emp.put("designation", l.getEmployee().getDesignation());
            emp.put("profilePicture", l.getEmployee().getProfilePicture());
            map.put("employee", emp);
        }
        
        if (l.getLeaveType() != null) {
            map.put("leaveTypeName", l.getLeaveType().getName());
            map.put("leaveTypeColor", l.getLeaveType().getColor());
        }
        
        map.put("fromDate", l.getFromDate());
        map.put("toDate", l.getToDate());
        map.put("days", l.getDays());
        map.put("status", l.getStatus());
        map.put("createdAt", l.getCreatedAt());
        return map;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class DashboardStats {
        private long totalEmployees;
        private long presentToday;
        private long absentToday;
        private long onLeaveToday;
        private long pendingLeaves;
        private long totalDepartments;
        private List<EmployeeBirthday> todayBirthdays;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class EmployeeBirthday {
        private Long id;
        private String fullName;
        private String profilePicture;
        private String designation;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class AttendanceTrendPoint {
        private String date;
        private long count;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class DeptHeadcount {
        private String department;
        private long count;
    }
}
