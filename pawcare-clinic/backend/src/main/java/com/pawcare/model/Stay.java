package com.pawcare.model;

import com.pawcare.error.ApiException;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "stays")
public class Stay {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private String petName;
  private String ownerName;
  @Enumerated(EnumType.STRING) @JdbcTypeCode(SqlTypes.VARCHAR)
  private KennelType kennelType;
  private LocalDate checkInDate;
  private int nights;
  private int totalPrice;
  @Enumerated(EnumType.STRING) @JdbcTypeCode(SqlTypes.VARCHAR)
  private StayStatus status;
  private int rescheduleCount;
  private int totalFee;
  private int discount;
  private Integer finalAmount;

  protected Stay() {}

  public Stay(String petName, String ownerName, KennelType type, LocalDate date, int nights) {
    this.petName = petName;
    this.ownerName = ownerName;
    this.kennelType = type;
    this.checkInDate = date;
    this.nights = nights;
    this.totalPrice = type.price(nights);
    this.status = StayStatus.BOOKED;
  }

  public void requireBooked() {
    if (status != StayStatus.BOOKED) {
      throw ApiException.conflict("Chỉ có thể thao tác trên đơn đang đặt.");
    }
  }

  public void cancel() {
    requireBooked();
    status = StayStatus.CANCELLED;
  }

  private int percentage(int rate) {
    return (int) ((totalPrice * (long) rate + 50) / 100);
  }

  public void validateMove(LocalDate newDate, LocalDate today) {
    requireBooked();
    if (newDate.isBefore(today) || newDate.equals(checkInDate)) {
      throw ApiException.invalid("Chọn một ngày từ hôm nay và khác ngày nhận hiện tại.");
    }
    if (rescheduleCount >= 2) {
      throw ApiException.conflict("Đơn đã đổi lịch đủ 2 lần.");
    }
    if (checkInDate.isBefore(today)) {
      throw ApiException.conflict("Đơn đã quá ngày nhận chuồng.");
    }
  }

  public RescheduleLog reschedule(LocalDate newDate, LocalDate today) {
    validateMove(newDate, today);
    int days = Math.toIntExact(ChronoUnit.DAYS.between(today, checkInDate));
    int fee = percentage(days == 0 ? 30 : days <= 2 ? 15 : 0);
    RescheduleLog log = new RescheduleLog(id, checkInDate, newDate, days, fee, today);
    checkInDate = newDate;
    rescheduleCount++;
    totalFee += fee;
    return log;
  }

  public void complete(String code) {
    requireBooked();
    if (code != null && !code.isBlank()) {
      if (!"PAW10".equals(code)) {
        throw ApiException.invalid("Mã ưu đãi không hợp lệ.");
      }
      if (nights < 2) {
        throw ApiException.invalid("PAW10 chỉ áp dụng cho đơn từ 2 đêm.");
      }
      discount = Math.min(100_000, percentage(10));
    }
    finalAmount = totalPrice + totalFee - discount;
    status = StayStatus.COMPLETED;
  }

  public Long getId() { return id; }
  public String getPetName() { return petName; }
  public String getOwnerName() { return ownerName; }
  public KennelType getKennelType() { return kennelType; }
  public LocalDate getCheckInDate() { return checkInDate; }
  public int getNights() { return nights; }
  public int getTotalPrice() { return totalPrice; }
  public StayStatus getStatus() { return status; }
  public int getRescheduleCount() { return rescheduleCount; }
  public int getTotalFee() { return totalFee; }
  public int getDiscount() { return discount; }
  public Integer getFinalAmount() { return finalAmount; }
}
