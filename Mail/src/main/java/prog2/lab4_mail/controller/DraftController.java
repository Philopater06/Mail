package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.Service.DraftService;
import prog2.lab4_mail.Service.MailService;

import java.util.List;

@RestController
@RequestMapping("/draft")
@CrossOrigin(origins = "http://localhost:4200")
public class DraftController {
    @Autowired
    MailService mailService;
    @Autowired
    DraftService draftService;

    @PostMapping(value="/makeDraft/{userId}", consumes = { MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<?> addDraft(@PathVariable Long userId, @RequestPart("draft") MailRequestDto draft, @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        return draftService.addDraft(userId, draft, files);
    }

    @PostMapping(value="/editDraft/{userId}", consumes = { MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<?> editDraft(@PathVariable Long userId, @RequestParam Long id, @RequestPart("draft") MailRequestDto draft, @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        return draftService.editDraft(userId,id,draft,files);
    }

    @DeleteMapping("/deleteDraft/{userId}")
    public ResponseEntity<?> deleteDraft(@PathVariable Long userId,@RequestBody Long id) {
        return draftService.removeMail(userId,id);
    }
}
