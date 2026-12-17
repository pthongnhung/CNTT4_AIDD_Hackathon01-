package com.pawcare.model;

import com.pawcare.error.ApiException;
import jakarta.persistence.*;
import java.time.LocalDate;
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
