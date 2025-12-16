package prog2.lab4_mail.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import prog2.lab4_mail.DTO.LabelRequestDto;
import prog2.lab4_mail.DTO.MailToLabelRequestDto;
import prog2.lab4_mail.entity.Label;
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
    public Label createLabel(@RequestBody LabelRequestDto request) {
        return labelService.createLabel(
                request.getUserId(),
                request.getName()
        );
    }

    @GetMapping
    public Label getLabel(@RequestParam Long userId, @RequestParam String name) {
        return labelService.getLabel(userId, name);
    }

    @DeleteMapping("/{labelId}")
    public void deleteLabel(@PathVariable Long labelId, @RequestParam Long userId) {
        labelService.deleteLabel(userId, labelId);
    }

    @PostMapping("/{labelId}/mails")
    public void addMailToLabel(@PathVariable Long labelId, @RequestBody MailToLabelRequestDto request) {

        Mail mail = mailService.getMailById(request.getMailId());
        labelService.addMailToLabel(labelId, mail);
    }
}
