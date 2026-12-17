package com.pawcare.service;

import com.pawcare.error.ApiException;
import com.pawcare.model.KennelType;
import com.pawcare.model.RescheduleLog;
import com.pawcare.model.Stay;
import com.pawcare.model.StayStatus;
import com.pawcare.repository.RescheduleLogRepository;
import com.pawcare.repository.StayRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StayService {
  private final StayRepository stays;
  private final RescheduleLogRepository logs;
  private final LocalDate today;

  public StayService(StayRepository stays, RescheduleLogRepository logs,
                     @Value("${pawcare.today}") String today) {
    this.stays = stays;
    this.logs = logs;
    this.today = StayInput.date(today);
  }

  public record CreateRequest(String petName, String ownerName, String kennelType,
                              String checkInDate, Integer nights) {}

  @Transactional(readOnly = true)
  public List<Stay> list(String petName, String status) {
    return stays.search(petName.strip(), StayInput.status(status));
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public Stay create(CreateRequest request) {
    String pet = StayInput.name(request.petName(), "Tên thú cưng");
    String owner = StayInput.name(request.ownerName(), "Tên chủ nuôi");
    LocalDate date = StayInput.checkIn(request.checkInDate(), today);
    if (request.nights() == null || request.nights() < 1 || request.nights() > 30) {
      throw ApiException.invalid("Số đêm phải là số nguyên từ 1 đến 30.");
    }
    if (!"SMALL".equals(request.kennelType()) && !"LARGE".equals(request.kennelType())) {
      throw ApiException.invalid("Loại chuồng phải là SMALL hoặc LARGE.");
    }
    KennelType type = KennelType.valueOf(request.kennelType());
    requireCapacity(date, type);
    return stays.save(new Stay(pet, owner, type, date, request.nights()));
  }

  private void requireCapacity(LocalDate date, KennelType type) {
    if (stays.lockKennelType(type.name()) == null) {
      throw new IllegalStateException("Missing kennel lock: " + type);
    }
    if (stays.countByCheckInDateAndKennelTypeAndStatus(date, type, StayStatus.BOOKED)
        >= KennelType.CAPACITY) {
      throw ApiException.conflict("Chuồng " + type + " đã đủ 4 chỗ ngày " + date + ".");
    }
  }

  private Stay lockStay(long id) {
    return stays.lockById(id).orElseThrow(() -> ApiException.missing(id));
  }

  @Transactional
  public Stay cancel(long id) {
    Stay stay = lockStay(id);
    stay.cancel();
    return stay;
  }

  public record MoveResult(Stay stay, int fee, List<RescheduleLog> history) {}

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public MoveResult reschedule(long id, String rawDate) {
    Stay stay = lockStay(id);
    stay.requireBooked();
    LocalDate date = StayInput.date(rawDate);
    stay.validateMove(date, today);
    requireCapacity(date, stay.getKennelType());
    RescheduleLog log = logs.save(stay.reschedule(date, today));
    return new MoveResult(stay, log.getFee(), logs.findByStayIdOrderByIdAsc(id));
  }

  @Transactional(readOnly = true)
  public List<RescheduleLog> history(long id) {
    if (!stays.existsById(id)) throw ApiException.missing(id);
    return logs.findByStayIdOrderByIdAsc(id);
  }

  @Transactional
  public Stay complete(long id, String code) {
    Stay stay = lockStay(id);
    stay.complete(code);
    return stay;
  }
}
