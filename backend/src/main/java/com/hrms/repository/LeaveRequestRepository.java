package com.hrms.repository;

import com.hrms.entity.LeaveRequest;
import com.hrms.entity.LeaveRequest.LeaveStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    @Query("""
        SELECT lr FROM LeaveRequest lr
        JOIN lr.employee e
        LEFT JOIN e.department d
        WHERE (:status IS NULL OR lr.status = :status)
          AND (:employeeId IS NULL OR e.id = :employeeId)
          AND (:departmentId IS NULL OR d.id = :departmentId)
          AND (:search IS NULL OR :search = '' OR
               LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY lr.createdAt DESC
        """)
    Page<LeaveRequest> findWithFilters(
            @Param("status") LeaveStatus status,
            @Param("employeeId") Long employeeId,
            @Param("departmentId") Long departmentId,
            @Param("search") String search,
            Pageable pageable
    );

    long countByStatus(LeaveStatus status);
    List<LeaveRequest> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    @Query("SELECT COUNT(lr) FROM LeaveRequest lr WHERE lr.employee.id = :employeeId AND lr.status = 'APPROVED' AND :date BETWEEN lr.fromDate AND lr.toDate")
    long countApprovedOnDate(@Param("employeeId") Long employeeId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(lr) FROM LeaveRequest lr WHERE lr.status = 'APPROVED' AND :date BETWEEN lr.fromDate AND lr.toDate")
    long countAllApprovedOnDate(@Param("date") LocalDate date);

    List<LeaveRequest> findByStatusOrderByCreatedAtDesc(LeaveStatus status);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.status = 'PENDING' ORDER BY lr.createdAt DESC")
    List<LeaveRequest> findRecentPending(Pageable pageable);
}
