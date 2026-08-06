package com.hrms.repository;

import com.hrms.entity.Attendance;
import com.hrms.entity.Attendance.AttendanceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate date);

    @Query("""
        SELECT a FROM Attendance a
        JOIN a.employee e
        LEFT JOIN e.department d
        WHERE (:date IS NULL OR a.attendanceDate = :date)
          AND (:departmentId IS NULL OR d.id = :departmentId)
          AND (:employeeId IS NULL OR e.id = :employeeId)
          AND (:status IS NULL OR a.status = :status)
          AND (:search IS NULL OR :search = '' OR
               LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')))
        """)
    Page<Attendance> findWithFilters(
            @Param("date") LocalDate date,
            @Param("departmentId") Long departmentId,
            @Param("employeeId") Long employeeId,
            @Param("status") AttendanceStatus status,
            @Param("search") String search,
            Pageable pageable
    );

    List<Attendance> findByEmployeeIdAndAttendanceDateBetween(Long employeeId, LocalDate from, LocalDate to);
    List<Attendance> findByAttendanceDate(LocalDate date);
    long countByAttendanceDateAndStatus(LocalDate date, AttendanceStatus status);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.attendanceDate = :date AND a.status IN ('PRESENT', 'LATE', 'HALF_DAY')")
    long countPresentOnDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.attendanceDate = :date AND a.status = 'ABSENT'")
    long countAbsentOnDate(@Param("date") LocalDate date);

    @Query("""
        SELECT a.attendanceDate, COUNT(a)
        FROM Attendance a
        WHERE a.status IN ('PRESENT', 'LATE', 'HALF_DAY')
          AND a.attendanceDate BETWEEN :from AND :to
        GROUP BY a.attendanceDate
        ORDER BY a.attendanceDate
        """)
    List<Object[]> getAttendanceTrend(@Param("from") LocalDate from, @Param("to") LocalDate to);
}
