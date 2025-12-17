package prog2.lab4_mail.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import prog2.lab4_mail.DTO.LabelRequestDto;
import prog2.lab4_mail.DTO.MailToLabelRequestDto;
import prog2.lab4_mail.DTO.MoveMailRequestDto;
import prog2.lab4_mail.entity.Label;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.Service.LabelService;
import prog2.lab4_mail.Service.MailService;

import java.util.List;

@RestController
@RequestMapping("/api/labels")
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
public class LabelController {

  private final LabelService labelService;
  private final MailService mailService;

  @PostMapping
  public ResponseEntity<?> createLabel(@RequestBody LabelRequestDto request) {
    return labelService.createLabel(
      request.getUserId(),
      request.getName()
    );
  }

  @GetMapping
  public ResponseEntity<?> getLabel(@RequestParam Long userId, @RequestParam String name) {
    return labelService.getLabel(userId, name);
  }

  @DeleteMapping("/{labelId}")
  public ResponseEntity<?> deleteLabel(@PathVariable Long labelId, @RequestParam Long userId) {
    return labelService.deleteLabel(userId, labelId);
  }

  @PostMapping("/{labelId}/mails")
  public ResponseEntity<?> addMailToLabel(@RequestParam Long userId, @PathVariable Long labelId, @RequestBody MailToLabelRequestDto request) {

    Mail mail = mailService.getMailById(request.getMailId());

    return labelService.addMailToLabel(userId,labelId, mail);
  }

  @PutMapping("/move/{userId}")
  public ResponseEntity<?> moveMailToLabel(@PathVariable Long userId, @RequestBody MoveMailRequestDto request) {
    return labelService.moveMailToLabel(
      userId,
      request.getMailId(),
      request.getOldLabelId(),
      request.getNewLabelId()
    );
  }

  @GetMapping("/mails")
  public List<Mail> getMailsByLabel(@RequestParam Long userId, @RequestParam String name) {
    return labelService.getLabelMails(userId, name);
  }

  @PutMapping("/{labelId}")
  public ResponseEntity<?> renameLabel(
    @PathVariable Long labelId,
    @RequestBody LabelRequestDto request
  ) {
    return labelService.renameLabel(request.getUserId(), labelId, request.getName());
  }

  @DeleteMapping("/{labelId}/mails/{mailId}")
  public ResponseEntity<?> deleteMailFromLabel(@PathVariable Long labelId, @PathVariable Long mailId, @RequestParam Long userId) {
    Mail mail = mailService.getMailById(mailId);
    return labelService.deleteMailFromLabel(userId, labelId, mail);
  }

  @GetMapping("/all")
  public List<Label> getAllLabels(@RequestParam Long userId) {
    return labelService.getAllLabels(userId);
  }

}
