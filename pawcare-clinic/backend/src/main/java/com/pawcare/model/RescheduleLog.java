package com.pawcare.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "reschedule_logs")
public class RescheduleLog {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private Long stayId;
  private LocalDate oldDate;
  private LocalDate newDate;
  private int daysBefore;
  private int fee;
  private LocalDate changedOn;

  protected RescheduleLog() {}

  RescheduleLog(Long stayId, LocalDate oldDate, LocalDate newDate, int daysBefore,
                int fee, LocalDate changedOn) {
    this.stayId = stayId;
    this.oldDate = oldDate;
    this.newDate = newDate;
    this.daysBefore = daysBefore;
    this.fee = fee;
    this.changedOn = changedOn;
  }

  public Long getId() { return id; }
  public Long getStayId() { return stayId; }
  public LocalDate getOldDate() { return oldDate; }
  public LocalDate getNewDate() { return newDate; }
  public int getDaysBefore() { return daysBefore; }
  public int getFee() { return fee; }
  public LocalDate getChangedOn() { return changedOn; }
}
