package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.util.ArrayList;
import java.util.List;

@Service
public class MailService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private MailRepository mailRepository;

    public ResponseEntity<Mail> addDraft(Long userId, MailRequestDto draft) {
        Mail mail = new Mail();
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        mail.setSender(user);
        mail.setBody(draft.getBody());
        mail.setSubject(draft.getSubject());
        mail.setIsDraft(true);

        if (draft.getReceiverEmails() != null && !draft.getReceiverEmails().isEmpty()) {
            List<User> realReceivers = new ArrayList<>();
            for (String receiverEmail : draft.getReceiverEmails()) {
                User realReceiver = userRepository.findByEmail(receiverEmail);
//                        .orElseThrow(() -> new RuntimeException("User not found"));
                if (realReceiver != null) {
                    realReceivers.add(realReceiver);
                }
            }
            mail.setReceiver(realReceivers);
        }

        Mail savedDraft = mailRepository.save(mail);
        return ResponseEntity.ok(savedDraft);
    }


    public ResponseEntity<?> send(Long userId, Long id) {

        Mail mail = mailRepository.findByMailId(id);
        if(!userId.equals(mail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not send a not owned message");
        }
        if(mail.getBody()==null || mail.getBody().isEmpty() ){
            return ResponseEntity.badRequest().body("Error: You can not send an empty body");
        }
        if( mail.getSubject() == null || mail.getSubject().isEmpty()){
            return ResponseEntity.badRequest().body("Error: You can not send an empty subject");
        }

        if(mail.getReceiver()==null || mail.getReceiver().isEmpty() ) {
            return ResponseEntity.badRequest().body("Error: Receiver list cannot be empty");
        }

        mail.setIsDraft(false);
        mailRepository.save(mail);
        //  mail.setIsDraft(dtoMail.getBody());
        //  mail.setSubject(dtoMail.getSubject());

        return ResponseEntity.ok(mail);
    }

}
