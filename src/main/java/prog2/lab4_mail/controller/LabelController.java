package prog2.lab4_mail.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import prog2.lab4_mail.DTO.LabelRequestDto;
import prog2.lab4_mail.DTO.MailToLabelRequestDto;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.Service.LabelService;
import prog2.lab4_mail.Service.MailService;

@RestController
@RequestMapping("/api/labels")
@RequiredArgsConstructor
public class LabelController {

    private final LabelService labelService;
    private final MailService mailService;

    @PostMapping
    public ResponseEntity<?> createLabel(@RequestBody LabelRequestDto request) {
        return labelService.createLabel(request);
    }

    @GetMapping
    public ResponseEntity<?> getLabel(@RequestParam Long userId, @RequestParam String name) {

        LabelRequestDto request = new LabelRequestDto();
        request.setUserId(userId);
        request.setName(name);

        return labelService.getLabel(request);
    }

    @DeleteMapping("/{labelId}")
    public ResponseEntity<?> deleteLabel(@PathVariable Long labelId, @RequestParam Long userId) {
        return labelService.deleteLabel(userId, labelId);
    }

    @PostMapping("/{labelId}/mails")
    public ResponseEntity<?> addMailToLabel(@PathVariable Long labelId, @RequestBody MailToLabelRequestDto request) {

        Mail mail = mailService.getMailById(request.getMailId());
        return labelService.addMailToLabel(labelId, mail);
    }
}
