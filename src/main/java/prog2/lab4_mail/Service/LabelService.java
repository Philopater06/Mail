package prog2.lab4_mail.Service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import java.nio.file.AccessDeniedException;

import prog2.lab4_mail.DTO.LabelRequestDto;
import prog2.lab4_mail.entity.Label;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.LabelRepository;

@Service
public class LabelService {

    private final LabelRepository labelRepository;

    public LabelService(LabelRepository labelRepository) {
        this.labelRepository = labelRepository;
    }

    public ResponseEntity<?> createLabel(LabelRequestDto request) {

        if (labelRepository.existsByUserIdAndName(request.getUserId(), request.getName())) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Label already exists");
            return ResponseEntity.badRequest().body(request);
        }

        Label label = new Label.Builder()
                .labelName(request.getName())
                .user(new User(request.getUserId()))
                .build();

        Label saved = labelRepository.save(label);

        request.setIsAuthenticated(true);
        return ResponseEntity.ok(saved);
    }

    public ResponseEntity<?> getLabel(LabelRequestDto request) {

        Label label = labelRepository
                .findByUserIdAndName(request.getUserId(), request.getName())
                .orElse(null);

        if (label == null) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Label not found");
            return ResponseEntity.badRequest().body(request);
        }

        request.setIsAuthenticated(true);
        return ResponseEntity.ok(label);
    }

    @Transactional
    public ResponseEntity<?> deleteLabel(Long userId, Long labelId) {

        Label label = labelRepository.findById(labelId).orElse(null);

        if (label == null) {
            return ResponseEntity.badRequest().body("Label not found");
        }

        if (!label.getUser().getUserId().equals(userId)) {
            return ResponseEntity.status(403).body("Not your label");
        }

        label.getMail().clear();
        labelRepository.delete(label);

        return ResponseEntity.ok("Label deleted successfully");
    }

    @Transactional
    public ResponseEntity<?> addMailToLabel(Long labelId, Mail mail) {

        Label label = labelRepository.findById(labelId).orElse(null);

        if (label == null) {
            return ResponseEntity.badRequest().body("Label not found");
        }

        label.addMail(mail);
        return ResponseEntity.ok("Mail added to label");
    }
}