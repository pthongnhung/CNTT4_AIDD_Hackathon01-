package com.pawcare.repository;

import com.pawcare.model.KennelType;
import com.pawcare.model.Stay;
import com.pawcare.model.StayStatus;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StayRepository extends JpaRepository<Stay, Long> {
  @Query("""
      select s from Stay s
      where locate(lower(:name), lower(s.petName)) > 0
        and (:status is null or s.status = :status)
      order by s.id
      """)
  List<Stay> search(@Param("name") String name, @Param("status") StayStatus status);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select s from Stay s where s.id = :id")
  Optional<Stay> lockById(@Param("id") long id);

  // An existing row is lockable even when there are no stays on the target date.
  @Query(value = "select kennel_type from kennel_locks where kennel_type = :type for update",
      nativeQuery = true)
  String lockKennelType(@Param("type") String type);

  long countByCheckInDateAndKennelTypeAndStatus(LocalDate date, KennelType type, StayStatus status);

  List<Stay> findByCheckInDate(LocalDate date);
}
