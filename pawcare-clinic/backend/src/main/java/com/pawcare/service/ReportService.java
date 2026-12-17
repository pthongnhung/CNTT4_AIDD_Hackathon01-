package com.pawcare.service;

import com.pawcare.model.KennelType;
import com.pawcare.model.Stay;
import com.pawcare.model.StayStatus;
import com.pawcare.repository.StayRepository;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {
  private final StayRepository stays;

  public ReportService(StayRepository stays) {
    this.stays = stays;
  }

  public record Capacity(int used, int available, int total) {}
  public record DailyReport(LocalDate date, Map<KennelType, Capacity> capacity, int completedCount,
                            long totalPrice, long totalFee, long discount, long finalAmount) {}

  @Transactional(readOnly = true)
  public DailyReport daily(String rawDate) {
    LocalDate date = StayInput.date(rawDate);
    Map<KennelType, Integer> used = new EnumMap<>(KennelType.class);
    int completed = 0;
    long gross = 0, fees = 0, discounts = 0, net = 0;
    // One query gives occupancy and revenue the same database snapshot.
    for (Stay stay : stays.findByCheckInDate(date)) {
      if (stay.getStatus() == StayStatus.BOOKED) {
        used.merge(stay.getKennelType(), 1, Integer::sum);
      } else if (stay.getStatus() == StayStatus.COMPLETED) {
        completed++;
        gross += stay.getTotalPrice();
        fees += stay.getTotalFee();
        discounts += stay.getDiscount();
        net += stay.getFinalAmount();
      }
    }
    Map<KennelType, Capacity> capacity = new EnumMap<>(KennelType.class);
    for (KennelType type : KennelType.values()) {
      int count = used.getOrDefault(type, 0);
      capacity.put(type, new Capacity(count, KennelType.CAPACITY - count, KennelType.CAPACITY));
    }
    return new DailyReport(date, capacity, completed, gross, fees, discounts, net);
  }
}
