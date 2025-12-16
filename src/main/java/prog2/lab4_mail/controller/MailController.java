package prog2.lab4_mail.controller;
import prog2.lab4_mail.DTO.MailFilterDto;

import prog2.lab4_mail.DTO.SortStrategyDto;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/mail")
@CrossOrigin(origins = "http://localhost:4200")
public class MailController {

    @Autowired
    private MailService mailService;



    @GetMapping("/{userId}")
    public List<Mail> getAllEmails(@PathVariable Long userId) {
        return mailService.getInbox(userId);
    }

    @PostMapping("/sendEmail/{userId}")
    public ResponseEntity<?> send(@PathVariable Long userId, @RequestBody Long id) {
        return mailService.sendMail(userId, id);
    }

    @DeleteMapping("/deleteEmail/{userId}")
    public ResponseEntity<?> deleteEmail(@PathVariable Long userId,@RequestBody Long id) {
        return mailService.deleteEmail(userId,id);
    }






}