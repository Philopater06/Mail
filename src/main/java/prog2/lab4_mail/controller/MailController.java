package prog2.lab4_mail.controller;
import prog2.lab4_mail.DTO.MailFilterDto;
import prog2.lab4_mail.DTO.MailRequestDto;

import prog2.lab4_mail.DTO.SortStrategyDto;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/mail")
public class MailController {
    @Autowired
    private MailService mailService;

//    @GetMapping()
//    public List<Mail> display(Long userId){
//        return mailService.getAllEmails(userId);
//    }

    @PostMapping("/makeDraft/{userId}")
    public ResponseEntity<?> addDraft(@PathVariable Long userId, @RequestBody MailRequestDto draft) {
        return mailService.addDraft(userId, draft);
    }

    @PostMapping("/editDraft/{userId}")
    public ResponseEntity<?> editDraft(@PathVariable Long userId,@RequestParam Long id,@RequestBody MailRequestDto draft) {
        return mailService.editDraft(userId,id,draft);
    }

    @PostMapping("/sendEmail/{userId}")
    public ResponseEntity<?> send(@PathVariable Long userId, @RequestBody Long id) {
        return mailService.send(userId, id);
    }

    @DeleteMapping("/deleteDraft/{userId}")
    public ResponseEntity<?> deleteDraft(@PathVariable Long userId,@RequestBody Long id) {
        return mailService.deleteDraft(userId,id);
    }

    @DeleteMapping("/deleteEmail/{userId}")
    public ResponseEntity<?> deleteEmail(@PathVariable Long userId,@RequestBody Long id) {
        return mailService.deleteEmail(userId,id);
    }

    @GetMapping("/filter/{userId}")
    public ResponseEntity<?> filter(@PathVariable Long userId,@RequestParam String type,@RequestBody MailFilterDto filters) {
        return mailService.filter(userId,type,filters);
    }
    @GetMapping("/search/{userId}")
    public ResponseEntity<?> search(@PathVariable Long userId,@RequestParam String type,@RequestParam String word,@RequestBody SortStrategyDto sorting) {
        return mailService.search(userId,type,word,sorting);
    }

    @GetMapping("/getAllEmails/{userId}")
    public List<Mail> getAllEmails(@PathVariable Long userId) {
        return mailService.getInbox(userId);
    }

//    @GetMapping("/sortByDate/{order}")
//    public List<Mail> sortByDate(@RequestBody List<Mail> mails,@PathVariable String order) {
//        return mailService.sortByDate(mails,order);
//    }
//    @GetMapping("/sortByDeletedDate/{order}")
//    public List<Mail> sortByDeletedDate(@RequestBody List<Mail> mails,@PathVariable String order) {
//        return mailService.sortByDeletedDate(mails,order);
//    }
//
//    @GetMapping("/sortByPriority/{order}")
//    public List<Mail> sortByPriority(@RequestBody List<Mail> mails ,@PathVariable String order) {
//        return mailService.sortByPriority(mails,order);
//    }

    @PostMapping("/moveToTrash/{userId}")
    public ResponseEntity<?> moveToTrash(@PathVariable Long userId, @RequestBody Long mailId){
        return mailService.moveToTrash(userId,mailId);
    }
    @PostMapping("/restoreFromTrash/{userId}")
    public ResponseEntity<?> restoreFromTrash(@PathVariable Long userId, @RequestBody Long mailId){
        return mailService.restoreFromTrash(userId,mailId);
    }

}