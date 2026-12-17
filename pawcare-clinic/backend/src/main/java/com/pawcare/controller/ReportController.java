package com.pawcare.controller;

import com.pawcare.service.ReportService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ReportController {
  private final ReportService service;

  public ReportController(ReportService service) {
    this.service = service;
  }

  @GetMapping("/api/reports/daily")
  public ReportService.DailyReport daily(@RequestParam String date) {
    return service.daily(date);
  }
}
