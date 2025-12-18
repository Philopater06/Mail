package prog2.lab4_mail.Service;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.entity.Mail;

import java.util.List;

@Service
public class SelectService {
    @Autowired
    private MailService mailService;

    @Autowired
    private TrashService trashService;

    @Autowired
    private DraftService draftService;

    @Autowired
    private LabelService labelService;

    @Transactional
    public ResponseEntity<?> deleteDraft(Long userId,List<Mail> mails){
        for (Mail mail : mails) {
            Long mailId = mail.getMailId();
            draftService.removeMail(userId,mailId);
        }
        return ResponseEntity.ok("removed");
    }

    @Transactional
    public ResponseEntity<?> deleteMail(Long userId,List<Mail> mails){
        for (Mail mail : mails) {
            Long mailId = mail.getMailId();
            trashService.moveToTrash(userId,mailId);
        }
        return ResponseEntity.ok("moved to trash");
    }
    @Transactional
    public ResponseEntity<?> restoreMail(Long userId,List<Mail> mails){
      for (Mail mail : mails) {
        Long mailId = mail.getMailId();
        trashService.restoreFromTrash(userId,mailId);
      }
      return ResponseEntity.ok("moved to trash");
    }
    @Transactional
    public ResponseEntity<?> moveToLabel(Long userId, Long oldLabelId, Long newLabelId, List<Long> mails){
      for (Long mailId : mails) {
        ResponseEntity<?> response = labelService.moveMailToLabel(userId, mailId, oldLabelId, newLabelId);
        if (!response.getStatusCode().is2xxSuccessful()) {
          return response;
        }
      }
      return ResponseEntity.ok("moved to trash");
    }

}
