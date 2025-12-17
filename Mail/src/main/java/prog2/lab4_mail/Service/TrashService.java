package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.TrashItem;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.TrashItemRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class TrashService {

    @Autowired
    UserRepository userRepository;

    @Autowired
    MailRepository mailRepository;

    @Autowired
    TrashItemRepository trashItemRepository;

    @Autowired
    @Lazy
    MailService mailService;

    public ResponseEntity<?> moveToTrash(Long userId, Long mailId){
        User user=userRepository.findByUserId(userId);
        List<Mail> sentMails=user.getSentEmails();
        List<Mail> receivedMails=user.getReceivedEmails();
        List<Mail> userAllMails=new ArrayList<>(sentMails);
        userAllMails.addAll(receivedMails);
        Mail mail=mailRepository.findByMailId(mailId);

        if(mail==null){
            return ResponseEntity.ok("mail not found");
        }
        List<TrashItem> trashMails = user.getTrash();
        if(!userAllMails.contains(mail)){
            return ResponseEntity.ok("this mail isn't there");
        }else{
            for(TrashItem trashMail :trashMails ){
                if(trashMail.getMail().equals(mail)){
                    return ResponseEntity.ok("this mail is already trashed");
                }
            }
            TrashItem trashMail = TrashItem.builder()
                    .mail(mail)
                    .deletedDate(LocalDateTime.now().toString())
                    .build();
            trashItemRepository.save(trashMail);

            trashMails.add(trashMail);
            user.setTrash(trashMails);
            userRepository.save(user);
            return ResponseEntity.ok("mail is now trashed");
        }
    }

    public ResponseEntity<?> restoreFromTrash(Long userId, Long mailId){
        Mail mail=mailRepository.findByMailId(mailId);
        if(mail==null){
            return ResponseEntity.ok("mail not found");
        }
        User user = userRepository.findByUserId(userId);
        List<TrashItem> trashMails = user.getTrash();
        for(TrashItem trashMail:trashMails){
            if(trashMail.getMail().equals(mail)){
                trashMails.remove(trashMail);
                user.setTrash(trashMails);
                trashItemRepository.delete(trashMail);
                userRepository.save(user);
                return ResponseEntity.ok("mail is now restored");
            }
        }
        return ResponseEntity.ok("mail is not in the trash");

    }

    public List<TrashItem> getTrash(Long userId){
        User user = userRepository.findByUserId(userId);
        List<TrashItem> trash =user.getTrash();
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusSeconds(30);
        for(TrashItem item:trash){
            LocalDateTime dateToCheck = LocalDateTime.parse(item.getDeletedDate());
            if(dateToCheck.isBefore(thirtyDaysAgo)){
                mailService.deleteEmail(userId, item.getMail().getMailId());
                trash.remove(item);
                trashItemRepository.delete(item);

            }
        }
        userRepository.save(user);
        return trash;

    }

    public List<Mail> getTrashMails(Long userId){
        List<TrashItem> trashItems = getTrash(userId);
        List<Mail> mails = new ArrayList<>();
        for (TrashItem trashItem : trashItems) {
            mails.add(trashItem.getMail());
        }
        return mails;
    }
}
