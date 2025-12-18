package prog2.lab4_mail.Service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.crossstore.ChangeSetPersister;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import prog2.lab4_mail.entity.Label;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.LabelRepository;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.nio.file.AccessDeniedException;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class LabelService {


  @Autowired
  private LabelRepository labelRepository;

  @Autowired
  private UserRepository userRepository;

  @Autowired
  private MailRepository mailRepository;

  @Transactional
  public ResponseEntity<?> createLabel(Long userId, String name) {
    if (labelRepository.existsByUser_UserIdAndLabelName(userId, name)) {
      return ResponseEntity.badRequest().body("Label already exists");
    }

    User user = userRepository.findById(userId).orElse(null);
    if (user == null) {
      return ResponseEntity.badRequest().body("User not found");
    }

    Label label = new Label.Builder()
      .labelName(name)
      .user(user)
      .build();
    labelRepository.save(label);
    System.out.println("Label created: " + label.getLabelName());

    return ResponseEntity.ok(label);
  }

  public ResponseEntity<?> getLabel(Long userId, String name) {
    Label label = labelRepository.findByUser_UserIdAndLabelName(userId, name).orElse(null);
    if (label == null) {
      return ResponseEntity.badRequest().body("Label not found");
    }
    return ResponseEntity.ok(label);
  }

  @Transactional
  public ResponseEntity<?> deleteLabel(Long userId, Long labelId) {

    Label label = labelRepository.findById(labelId)
      .orElseThrow(() -> new NoSuchElementException("Label not found"));

    if (!label.getUser().getUserId().equals(userId)) {
      return ResponseEntity.badRequest().body("Not your label");
    }

    for(Mail mail : label.getMail()){
      mail.getLabel().remove(label);
    }

    label.getMail().clear();
    labelRepository.delete(label);
    return ResponseEntity.ok("label removed");

  }


  @Transactional
  public ResponseEntity<?> addMailToLabel(Long userId,Long labelId, Mail mail) {

    Label label = labelRepository.findById(labelId).orElse(null);
    if (label == null) {
      return ResponseEntity.badRequest().body("Label not found");
    }

    if (!label.getUser().getUserId().equals(userId)) {
      return ResponseEntity.badRequest().body("Access denied: You do not own this label");
    }

    if (mail == null) {
      return ResponseEntity.badRequest().body("Mail not found");
    }

    if (!mail.getLabel().contains(label)) {
      mail.getLabel().add(label);
    }

    mailRepository.save(mail);
    return ResponseEntity.ok(mail);
  }

  @Transactional
  public ResponseEntity<?> moveMailToLabel(Long userId, Long mailId, Long oldLabelId, Long newLabelId) {

    Mail mail = mailRepository.findById(mailId).orElse(null);
    if (mail == null) {
      return ResponseEntity.badRequest().body("Mail not found");
    }

    // 1. ALWAYS validate the New Label
    Label newLabel = labelRepository.findById(newLabelId).orElse(null);
    if (newLabel == null) {
      return ResponseEntity.badRequest().body("New label not found");
    }

    if (!newLabel.getUser().getUserId().equals(userId)) {
      return ResponseEntity.badRequest().body("Access denied: You do not own the destination label");
    }

    List<Label> mailLabels = mail.getLabel();

    // 2. HANDLE OLD LABEL LOGIC
    // Only try to find and remove old label if a valid ID (> 0) is provided
    if (oldLabelId != null && oldLabelId > 0) {
      Label oldLabel = labelRepository.findById(oldLabelId).orElse(null);

      if (oldLabel == null) {
        return ResponseEntity.badRequest().body("Old label not found");
      }

      if (!oldLabel.getUser().getUserId().equals(userId)) {
        return ResponseEntity.badRequest().body("Access denied: You do not own the source label");
      }

      if (mailLabels.contains(oldLabel)) {
        mailLabels.remove(oldLabel);
      } else {
        // Optional: decide if you want to throw error if mail wasn't in old label
        // For now, we can ignore or return error.
        // return ResponseEntity.badRequest().body("Mail was not in the source label");
      }
    }

    // 3. ADD TO NEW LABEL
    // Prevent duplicates
    if (!mailLabels.contains(newLabel)) {
      mailLabels.add(newLabel);
    }

    mailRepository.save(mail);

    // Return appropriate message based on action
    String msg = (oldLabelId != null && oldLabelId > 0)
      ? "Mail moved successfully"
      : "Mail added to label successfully";

    return ResponseEntity.ok(msg);
  }


  @Transactional
  public List<Mail> getLabelMails(Long userId, String labelName){
    Label label = labelRepository.findByUser_UserIdAndLabelName(userId, labelName).orElse(null);
    if(label == null){
      return new ArrayList<>();
    }

    List<Mail> mails = label.getMail();
    if (mails == null) {
      return new ArrayList<>();
    }

    // Force initialization of the collection
    mails.size();

    return new ArrayList<>(mails);
  }

  @Transactional
  public ResponseEntity<?> renameLabel(Long userId, Long labelId, String newLabelName){
    Label label = labelRepository.findById(labelId).orElse(null);
    if (label == null) {
      return ResponseEntity.badRequest().body("Label not found");
    }
    if(!label.getUser().getUserId().equals(userId)){
      return ResponseEntity.badRequest().body("You do not own this label");
    }
    if (labelRepository.existsByUser_UserIdAndLabelName(userId, newLabelName)) {
      return ResponseEntity.badRequest().body("There exists already label with this name");
    }
    label.setLabelName(newLabelName);
    labelRepository.save(label);
    return ResponseEntity.ok(label);
  }

  @Transactional
  public ResponseEntity<?> deleteMailFromLabel(Long userId,Long labelId, Mail mail) {

    Label label = labelRepository.findById(labelId).orElse(null);

    if (label == null) {
      return ResponseEntity.badRequest().body("Label not found");
    }

    if (!label.getUser().getUserId().equals(userId)) {
      return ResponseEntity.badRequest().body("Access denied: You do not own this label");
    }

    if (mail == null) {
      return ResponseEntity.badRequest().body("Mail not found");
    }

    if (!mail.getLabel().contains(label)) {
      return ResponseEntity.badRequest().body("Mail is not in this folder");
    }

    mail.getLabel().remove(label);
    mailRepository.save(mail);
    return ResponseEntity.ok(mail);
  }

  public List<Label> getAllLabels(Long userId) {
    return labelRepository.findByUser_UserId(userId);
  }
}
