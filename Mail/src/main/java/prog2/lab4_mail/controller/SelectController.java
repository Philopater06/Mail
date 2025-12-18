package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.DTO.MoveMailRequestDto;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.Service.SelectService;
import prog2.lab4_mail.entity.Mail;

import java.util.List;

@RestController
@RequestMapping("/select")
@CrossOrigin(origins = "http://localhost:4200")
public class SelectController {

    @Autowired
    private SelectService selectService;

    @DeleteMapping("/deleteDraft/{userId}")
    public ResponseEntity<?> deleteDraft(@PathVariable Long userId,@RequestBody List<Mail> drafts) {
        return selectService.deleteDraft(userId,drafts);
    }

    @DeleteMapping("/deleteMail/{userId}")
    public ResponseEntity<?> deleteMail(@PathVariable Long userId,@RequestBody List<Mail> drafts) {
        return selectService.deleteMail(userId,drafts);
    }

    @DeleteMapping("/restoreMail/{userId}")
    public ResponseEntity<?> restoreMail(@PathVariable Long userId,@RequestBody List<Mail> drafts) {
      return selectService.restoreMail(userId,drafts);
    }

    @PutMapping("/moveToLabel/{userId}")
    public ResponseEntity<?> moveToLabel(@PathVariable Long userId,@RequestBody MoveMailRequestDto request) {
      return selectService.moveToLabel( userId, request.getOldLabelId() , request.getNewLabelId() ,request.getMailIds() );
    }
}
