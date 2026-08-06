package com.hrms.service;

import com.hrms.entity.Attendance;
import com.hrms.entity.Employee;
import com.hrms.entity.LeaveRequest;
import com.hrms.entity.Payroll;
import com.hrms.repository.AttendanceRepository;
import com.hrms.repository.EmployeeRepository;
import com.hrms.repository.LeaveRequestRepository;
import com.hrms.repository.PayrollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRepository;
    private final PayrollRepository payrollRepository;

    @Transactional(readOnly = true)
    public byte[] generateEmployeeReport() {
        List<Employee> employees = employeeRepository.findAll();
        StringBuilder sb = new StringBuilder("ID,Name,Email,Designation,Department,Status,Join Date\n");
        for (Employee e : employees) {
            sb.append(String.format("%d,%s,%s,%s,%s,%s,%s\n",
                    e.getId(),
                    e.getFullName(),
                    e.getEmail(),
                    e.getDesignation(),
                    e.getDepartment() != null ? e.getDepartment().getName() : "N/A",
                    e.getStatus(),
                    e.getJoiningDate() != null ? e.getJoiningDate().toString() : ""));
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] generateAttendanceReport() {
        List<Attendance> attendances = attendanceRepository.findAll();
        StringBuilder sb = new StringBuilder("Date,Employee,Status,ClockIn,ClockOut,Hours\n");
        for (Attendance a : attendances) {
            sb.append(String.format("%s,%s,%s,%s,%s,%.2f\n",
                    a.getAttendanceDate(),
                    a.getEmployee().getFullName(),
                    a.getStatus(),
                    a.getClockIn() != null ? a.getClockIn() : "",
                    a.getClockOut() != null ? a.getClockOut() : "",
                    a.getWorkingHours() != null ? a.getWorkingHours() : 0.0));
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] generateLeaveReport() {
        List<LeaveRequest> leaves = leaveRepository.findAll();
        StringBuilder sb = new StringBuilder("Employee,Type,From,To,Days,Status,Reason\n");
        for (LeaveRequest l : leaves) {
            sb.append(String.format("%s,%s,%s,%s,%d,%s,%s\n",
                    l.getEmployee().getFullName(),
                    l.getLeaveType().getName(),
                    l.getFromDate(),
                    l.getToDate(),
                    l.getDays(),
                    l.getStatus(),
                    l.getReason().replace(",", " ")));
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] generatePayrollReport() {
        List<Payroll> payrolls = payrollRepository.findAll();
        StringBuilder sb = new StringBuilder("Employee,Month,Year,Basic,Allowances,Deductions,Net,Status\n");
        for (Payroll p : payrolls) {
            sb.append(String.format("%s,%s,%d,%.2f,%.2f,%.2f,%.2f,%s\n",
                    p.getEmployee().getFullName(),
                    p.getPeriodMonth(),
                    p.getPeriodYear(),
                    p.getBaseSalary(),
                    p.getBonus(),
                    p.getDeductions(),
                    p.getNetPay(),
                    p.getStatus()));
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] generateTurnoverReport() {
        List<Employee> employees = employeeRepository.findAll();
        StringBuilder sb = new StringBuilder("Name,Designation,Join Date,Status\n");
        for (Employee e : employees) {
            sb.append(String.format("%s,%s,%s,%s\n",
                    e.getFullName(),
                    e.getDesignation(),
                    e.getJoiningDate(),
                    e.getStatus()));
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }
}
