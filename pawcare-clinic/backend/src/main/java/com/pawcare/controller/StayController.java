package com.pawcare.controller;

import com.pawcare.model.RescheduleLog;
import com.pawcare.model.Stay;
import com.pawcare.service.StayService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stays")
public class StayController {
  private final StayService service;

  public StayController(StayService service) {
    this.service = service;
  }

  @GetMapping
  public List<Stay> list(@RequestParam(defaultValue = "") String petName,
                         @RequestParam(required = false) String status) {
    return service.list(petName, status);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Stay create(@RequestBody StayService.CreateRequest request) {
    return service.create(request);
  }

  @PostMapping("/{id}/cancel")
  public Stay cancel(@PathVariable long id) {
    return service.cancel(id);
  }

  public record MoveRequest(String newDate) {}
  public record CompletionRequest(String loyaltyCode) {}

  @PostMapping("/{id}/reschedule")
  public StayService.MoveResult reschedule(@PathVariable long id, @RequestBody MoveRequest request) {
    return service.reschedule(id, request.newDate());
  }

  @GetMapping("/{id}/history")
  public List<RescheduleLog> history(@PathVariable long id) {
    return service.history(id);
  }

  @PostMapping("/{id}/complete")
  public Stay complete(@PathVariable long id, @RequestBody(required = false) CompletionRequest request) {
    return service.complete(id, request == null ? null : request.loyaltyCode());
  }
}
