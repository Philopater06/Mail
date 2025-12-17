package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.DTO.MailFilterDto;
import prog2.lab4_mail.DTO.PaginatedDto;
import prog2.lab4_mail.DTO.SortStrategyDto;
import prog2.lab4_mail.Filter.*;
import prog2.lab4_mail.FiltersFactory.FilterFactory;
import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Sort.SortByDate;
import prog2.lab4_mail.Sort.SortByPriority;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.TrashItem;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.AttachmentRepository;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.TrashItemRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class MailService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private MailRepository mailRepository;

    @Autowired
    private TrashItemRepository trashItemRepository;

    @Autowired
    private AttachmentRepository attachmentRepository;

    @Autowired
    @Lazy
    private TrashService trashService;

    public ResponseEntity<?> sendMail(Long userId, Long id) {
        Mail originalMail = mailRepository.findById(id).orElseThrow(() -> new RuntimeException("Mail not found"));
        if(!userId.equals(originalMail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not send a not owned message");
        }
        if (originalMail.getSubject() == null || originalMail.getSubject().trim().isEmpty()) {
          return ResponseEntity.badRequest().body("Error: Subject is missing. Please edit the draft to add a subject.");
        }
        if (originalMail.getBody() == null || originalMail.getBody().trim().isEmpty()) {
          return ResponseEntity.badRequest().body("Error: Message body is empty. Please edit the draft to add content.");
        }

        if (originalMail.getReceivers() == null || originalMail.getReceivers().isEmpty()){
          return ResponseEntity.badRequest().body("Error: Select at least one receiver");
        }

        if (originalMail.getSubject() == null || originalMail.getSubject().trim().isEmpty()) {
          return ResponseEntity.badRequest().body("Error: Subject is missing. Please edit the draft to add a subject.");
        }
        if (originalMail.getBody() == null || originalMail.getBody().trim().isEmpty()) {
          return ResponseEntity.badRequest().body("Error: Message body is empty. Please edit the draft to add content.");
        }

        if (originalMail.getReceivers() == null || originalMail.getReceivers().isEmpty()){
          return ResponseEntity.badRequest().body("Error: Select at least one receiver");
        }

        Mail updatedMail = originalMail.toBuilder()
                .isDraft(false)
                .createdDate(LocalDateTime.now().toString())
                .build();


        mailRepository.save(updatedMail);
        return ResponseEntity.ok(updatedMail);
    }

    public ResponseEntity<?> deleteEmail(Long userId, Long id) {
        Mail mail = mailRepository.findByMailId(id);
        User user = userRepository.findByUserId(userId);
        if(mail.getIsDraft()){
            return ResponseEntity.ok("this is a draft ");
        }
        Mail updatedMail;
        if( mail.getSender()!=null && !userId.equals(mail.getSender().getUserId()) && !mail.getReceivers().contains(user)){
            return ResponseEntity.badRequest().body("Error: You can not delete a not owned message");
        }

        if(mail.getSender()!=null && userId.equals(mail.getSender().getUserId())){
            updatedMail = mail.toBuilder()
                    .sender(null)
                    .build();
            List<TrashItem> trash=user.getTrash();

            trash.removeIf(trashElement -> trashElement.getMail().equals(mail));
            user.setTrash(trash);
            userRepository.save(user);
            mailRepository.save(updatedMail);
            if(updatedMail.getSender()==null && updatedMail.getReceivers().isEmpty()){
                mailRepository.delete(mail);
                return ResponseEntity.ok("whole email is deleted");
            }
            return ResponseEntity.ok("you been removed as a sender form the email ");
        }
        List<User> updatedReceivers=new ArrayList<>();
        for(User u : mail.getReceivers()){
            if(u!=null && !u.getUserId().equals(userId)){
                updatedReceivers.add(u);
            }
        }
        updatedMail = mail.toBuilder()
                .receivers(updatedReceivers)
                .build();


        if(updatedMail.getSender()==null && updatedMail.getReceivers().isEmpty()){
            List<TrashItem> trash=user.getTrash();
            trash.removeIf(trashElement -> trashElement.getMail().equals(mail));
            user.toBuilder().trash(trash).build();
            userRepository.save(user);
            mailRepository.delete(mail);
            return ResponseEntity.ok("whole email is deleted");
        }
        List<TrashItem> trash=user.getTrash();
        trash.removeIf(trashElement -> trashElement.getMail().equals(mail));
        user.toBuilder().trash(trash).build();
        userRepository.save(user);
        mailRepository.save(updatedMail);
        return ResponseEntity.ok("you been removed as a receiver form the email ");

    }

    public List<Mail> getSentMails(Long userId){
        User user=userRepository.findByUserId(userId);
        List<Mail> allSentMails = user.getSentEmails();
        List<Mail> trashMails = trashService.getTrashMails(userId);
        List<Mail> sentMails = new ArrayList<>();
        for (Mail mail : allSentMails){
            if(!mail.getIsDraft() && !trashMails.contains(mail)){
                sentMails.add(mail);
            }
        }
        return sentMails;
    }

    public List<Mail> getReceivedEmails(Long userId){
        User user=userRepository.findByUserId(userId);
        List<Mail> allReceivedMails = user.getReceivedEmails();
        List<Mail> trashMails = trashService.getTrashMails(userId);
        List<Mail> receivedMails = new ArrayList<>();
        for (Mail mail : allReceivedMails){
            if(!mail.getIsDraft() && !trashMails.contains(mail)){
                receivedMails.add(mail);
            }
        }
        return receivedMails;
    }

    public List<Mail> getInbox(Long userId){
        List<Mail> sentMails =getSentMails(userId);
        List<Mail> receivedMails = getReceivedEmails(userId);
        List<Mail> trashMails = trashService.getTrashMails(userId);
        List<Mail> userAllMails=new ArrayList<>(sentMails);
        for(Mail mail : receivedMails){
            if(!userAllMails.contains(mail) && !trashMails.contains(mail)){
                userAllMails.add(mail);
            }
        }

        return userAllMails;
    }


  public Mail getMailById(Long mailId){
    return mailRepository.findByMailId(mailId);
  }





}
