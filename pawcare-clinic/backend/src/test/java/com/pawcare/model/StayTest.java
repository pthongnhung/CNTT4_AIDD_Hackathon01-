package com.pawcare.model;

import com.pawcare.error.ApiException;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class StayTest {
  private static final LocalDate TODAY = LocalDate.of(2026, 12, 20);

  private Stay stay(int days, int nights) {
    return new Stay("Milo", "An", KennelType.SMALL, TODAY.plusDays(days), nights);
  }

  @ParameterizedTest
  @CsvSource({"0,120000", "1,60000", "2,60000", "3,0", "10,0"})
  void feeUsesOriginalDate(int days, int expected) {
    Stay stay = stay(days, 2);
    RescheduleLog log = stay.reschedule(TODAY.plusDays(20), TODAY);
    assertEquals(expected, log.getFee());
    assertEquals(days, log.getDaysBefore());
    assertEquals(TODAY.plusDays(days), log.getOldDate());
    assertEquals(TODAY, log.getChangedOn());
    assertEquals(expected, stay.getTotalFee());
  }

  @Test
  void moveTwiceThenApplyDiscountOnlyOnBasePrice() {
    Stay stay = stay(1, 2);
    stay.reschedule(TODAY, TODAY);
    stay.reschedule(TODAY.plusDays(4), TODAY);
    assertThrows(ApiException.class, () -> stay.reschedule(TODAY.plusDays(5), TODAY));
    assertEquals(2, stay.getRescheduleCount());
    assertEquals(180_000, stay.getTotalFee());
    stay.complete("PAW10");
    assertEquals(40_000, stay.getDiscount());
    assertEquals(540_000, stay.getFinalAmount());
    assertThrows(ApiException.class, stay::cancel);
    assertThrows(ApiException.class, () -> stay.complete(null));
    assertThrows(ApiException.class, () -> stay.reschedule(TODAY, TODAY));
    assertEquals(StayStatus.COMPLETED, stay.getStatus());
  }

  @Test
  void cannotMovePastCheckIn() {
    Stay stay = stay(-1, 1);
    assertThrows(ApiException.class, () -> stay.reschedule(TODAY, TODAY));
    assertEquals(0, stay.getRescheduleCount());
    assertEquals(TODAY.minusDays(1), stay.getCheckInDate());
  }

  @Test
  void discountInvalidOrCapped() {
    Stay shortStay = stay(0, 1);
    assertThrows(ApiException.class, () -> shortStay.complete("PAW10"));
    assertEquals(StayStatus.BOOKED, shortStay.getStatus());
    shortStay.complete(null);
    assertEquals(200_000, shortStay.getFinalAmount());
    Stay longStay = stay(1, 30);
    assertThrows(ApiException.class, () -> longStay.complete("paw10"));
    longStay.complete("PAW10");
    assertEquals(100_000, longStay.getDiscount());
    assertEquals(5_900_000, longStay.getFinalAmount());
  }
}
