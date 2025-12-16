package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.entity.Attachment;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.AttachmentRepository;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.util.ArrayList;
import java.util.List;

@Service
public class AttachmentService {

    @Autowired
    private MailRepository mailRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AttachmentRepository attachmentRepository;



    public ResponseEntity<?> viewAttachment(Long userId, Long attachmentId){
        User user=userRepository.findByUserId(userId);
        List<Mail> sentMails=user.getSentEmails();
        List<Mail> receivedMails=user.getReceivedEmails();
        List<Mail> userAllMails=new ArrayList<>(sentMails);
        userAllMails.addAll(receivedMails);

        Attachment attachment = attachmentRepository.findById(attachmentId).orElse(null);

        if(attachment==null){
            return ResponseEntity.ok("attachment not found");
        }
        Mail attachmentMail = attachment.getMail();
        if(attachmentMail.getSender()!=null && attachmentMail.getSender().equals(user)){
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + attachment.getFileName() + "\"")
                    .contentType(MediaType.parseMediaType(attachment.getFileType()))
                    .body(new ByteArrayResource(attachment.getData()));
        }
        if(!attachmentMail.getIsDraft() && attachmentMail.getReceivers().stream().anyMatch(r -> {
            return r.getUserId().equals(userId);
        })){
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + attachment.getFileName() + "\"")
                    .contentType(MediaType.parseMediaType(attachment.getFileType()))
                    .body(new ByteArrayResource(attachment.getData()));
        }else{
            return ResponseEntity.badRequest().body("you have no access on this file");
        }
    }
}
