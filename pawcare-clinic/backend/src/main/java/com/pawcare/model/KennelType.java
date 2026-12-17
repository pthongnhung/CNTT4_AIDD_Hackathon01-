package com.pawcare.model;

public enum KennelType {
  SMALL(200_000), LARGE(250_000);

  public static final int CAPACITY = 4;
  private final int nightlyRate;

  KennelType(int nightlyRate) {
    this.nightlyRate = nightlyRate;
  }

  public int price(int nights) {
    return nightlyRate * nights;
  }
}
