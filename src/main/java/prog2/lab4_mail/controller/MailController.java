package prog2.lab4_mail.controller;
import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.repository.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/mail")
public class MailController {
    private MailService mailService;


    @PostMapping("/makeDraft/{userId}")
    public ResponseEntity<Mail> addDraft(@PathVariable Long userId, @RequestBody MailRequestDto draft) {
        return mailService.addDraft(userId, draft);
    }

    @PostMapping("/sendEmail/{userId}")
    public ResponseEntity<?> send(@PathVariable Long userId, @RequestBody Long id) {
        return mailService.send(userId, id);
    }
}