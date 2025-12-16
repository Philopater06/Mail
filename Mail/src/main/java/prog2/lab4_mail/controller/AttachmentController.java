package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.Service.AttachmentService;
import prog2.lab4_mail.Service.MailService;

@RestController
@RequestMapping("/attachment")
@CrossOrigin(origins = "http://localhost:4200")
public class AttachmentController {

    @Autowired
    private AttachmentService attachmentService;

    @GetMapping("/view/{userId}")
    public ResponseEntity<?> viewAttachment(@PathVariable Long userId, @RequestParam Long attachmentId){
        return attachmentService.viewAttachment(userId,attachmentId);
    }
}
