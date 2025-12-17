package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.entity.Attachment;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DraftService {
    @Autowired
    MailRepository mailRepository;

    @Autowired
    UserRepository userRepository;

    public List<Mail> getDraft(Long userId){
        User user=userRepository.findByUserId(userId);
        List<Mail> draftMails = new ArrayList<>();
        List<Mail> allSentMails =user.getSentEmails();
        for(Mail mail : allSentMails){
            if (mail.getIsDraft()){
                draftMails.add(mail);
            }
        }

        return draftMails;
    }

    public ResponseEntity<?> addDraft(Long userId, MailRequestDto draft, List<MultipartFile> files) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Sender not found");
        }
        
        // Validate receivers only if they are provided
        List<String> receiversMails = draft.getReceiverEmails();
        if (receiversMails != null && !receiversMails.isEmpty()) {
            for(String receiverMail : receiversMails) {
                if (receiverMail != null && !receiverMail.trim().isEmpty()) {
                    User u = userRepository.findByEmail(receiverMail).orElse(null);
                    if (u == null) {
                        return ResponseEntity.badRequest().body("Receiver not found: " + receiverMail);
                    }
                    if(user.equals(u)){
                        return ResponseEntity.badRequest().body("Can't send to the sender");
                    }
                }
            }
        }
        
        // Build mail with optional fields (null-safe)
        Mail mail = Mail.builder()
                .sender(user)
                .body(draft.getBody() != null ? draft.getBody() : "")
                .subject(draft.getSubject() != null ? draft.getSubject() : "")
                .isDraft(true)
                .createdDate(LocalDateTime.now().toString())
                .priority(draft.getPriority() != null ? draft.getPriority() : 2L)
                .build();

        if (files != null && !files.isEmpty()) {
            List<Attachment> attachmentEntities = new ArrayList<>();
            for (MultipartFile file : files) {
                try {
                    Attachment attachment = Attachment.builder()
                            .fileName(file.getOriginalFilename())
                            .fileType(file.getContentType())
                            .data(file.getBytes())
                            .mail(mail)
                            .build();
                    attachmentEntities.add(attachment);
                } catch (IOException e) {
                    return ResponseEntity.internalServerError().body("Error processing attachment: " + file.getOriginalFilename());
                }
            }

            mail.setAttachments(attachmentEntities);
        }

        if (draft.getReceiverEmails() != null && !draft.getReceiverEmails().isEmpty()) {
            List<User> realReceivers = new ArrayList<>();
            for (String receiverEmail : draft.getReceiverEmails()) {
                if (receiverEmail != null && !receiverEmail.trim().isEmpty()) {
                    User realReceiver = userRepository.findByEmail(receiverEmail).orElse(null);
                    if (realReceiver == null) {
                        return ResponseEntity.badRequest().body("Receiver not found");
                    }
                    realReceivers.add(realReceiver);
                }
            }
            if (!realReceivers.isEmpty()) {
                mail.setReceivers(realReceivers);
            }
        }

        Mail savedDraft = mailRepository.save(mail);
        return ResponseEntity.ok(savedDraft);
    }

    public ResponseEntity<?> editDraft(Long userId, Long id ,MailRequestDto draft, List<MultipartFile> files) {
        Mail originalMail = mailRepository.findById(id).orElse(null);
        if (originalMail == null) {
            return ResponseEntity.badRequest().body("Draft not found");
        }
        
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Sender not found");
        }
        
        // Validate receivers only if they are provided
        List<String> receiversMails = draft.getReceiverEmails();
        if (receiversMails != null && !receiversMails.isEmpty()) {
            for(String receiverMail : receiversMails) {
                if (receiverMail != null && !receiverMail.trim().isEmpty()) {
                    User u = userRepository.findByEmail(receiverMail).orElse(null);
                    if (u == null) {
                        return ResponseEntity.badRequest().body("Receiver not found: " + receiverMail);
                    }
                    if(user.equals(u)){
                        return ResponseEntity.badRequest().body("Can't send to the sender");
                    }
                }
            }
        }
        
        if(!userId.equals(originalMail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not send a not owned message");
        }
        if(!originalMail.getIsDraft()){
            return ResponseEntity.badRequest().body("Error: You can not edit a sent email");
        }

        List<User> realReceivers = new ArrayList<>();
        if (draft.getReceiverEmails() != null && !draft.getReceiverEmails().isEmpty()) {
            for (String receiverEmail : draft.getReceiverEmails()) {
                if (receiverEmail != null && !receiverEmail.trim().isEmpty()) {
                    User realReceiver = userRepository.findByEmail(receiverEmail).orElse(null);
                    if (realReceiver == null) {
                        return ResponseEntity.badRequest().body("Receiver not found");
                    }
                    realReceivers.add(realReceiver);
                }
            }
        }

        List<Attachment> currentAttachments = originalMail.getAttachments();
        if (currentAttachments == null) {
            currentAttachments = new ArrayList<>();
        }
        
        Mail updatedMail = originalMail.toBuilder()
          .body(draft.getBody() != null ? draft.getBody() : originalMail.getBody())
          .subject(draft.getSubject() != null ? draft.getSubject() : originalMail.getSubject())
          .isDraft(true)
          .receivers(!realReceivers.isEmpty() ? realReceivers : originalMail.getReceivers())
          .attachments(currentAttachments)
          .priority(draft.getPriority() != null ? draft.getPriority() : originalMail.getPriority())
          .build();

        mailRepository.save(updatedMail);
        if (files != null && !files.isEmpty()) {
            for (MultipartFile file : files) {
                try {
                    Attachment attachment = Attachment.builder()
                            .fileName(file.getOriginalFilename())
                            .fileType(file.getContentType())
                            .data(file.getBytes())
                            .mail(updatedMail)
                            .build();
                    currentAttachments.add(attachment);


                } catch (IOException e) {
                    return ResponseEntity.internalServerError().body("Error processing attachment: " + file.getOriginalFilename());
                }

            }
          updatedMail.setAttachments(currentAttachments);
        }

        mailRepository.save(updatedMail);
        return ResponseEntity.ok(updatedMail);
    }

    public ResponseEntity<?> removeMail(Long userId, Long id) {
        Mail mail = mailRepository.findByMailId(id);
        if(!userId.equals(mail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not delete a not owned message");
        }
        mailRepository.delete(mail);
        return ResponseEntity.ok("removed");
    }

}
