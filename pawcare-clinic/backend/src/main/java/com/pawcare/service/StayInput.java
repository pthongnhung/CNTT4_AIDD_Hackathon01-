package com.pawcare.service;

import com.pawcare.error.ApiException;
import com.pawcare.model.StayStatus;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;

final class StayInput {
  private StayInput() {}

  static String name(String raw, String label) {
    String value = raw == null ? "" : raw.strip();
    if (value.isEmpty() || value.codePointCount(0, value.length()) > 100) {
      throw ApiException.invalid(label + " phải có từ 1 đến 100 ký tự.");
    }
    return value;
  }

  static StayStatus status(String raw) {
    if (raw == null) return null;
    try {
      return StayStatus.valueOf(raw);
    } catch (IllegalArgumentException e) {
      throw ApiException.invalid("Trạng thái phải là BOOKED, CANCELLED hoặc COMPLETED.");
    }
  }

  static LocalDate date(String raw) {
    if (raw == null || !raw.matches("[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}")) {
      throw ApiException.invalid("Ngày phải có định dạng YYYY-MM-DD.");
    }
    try {
      return LocalDate.parse(raw);
    } catch (DateTimeParseException e) {
      throw ApiException.invalid("Ngày không tồn tại trên lịch.");
    }
  }

  static LocalDate checkIn(String raw, LocalDate today) {
    LocalDate date = date(raw);
    if (date.isBefore(today)) {
      throw ApiException.invalid("Ngày nhận chuồng không được trước " + today + ".");
    }
    return date;
  }
}
