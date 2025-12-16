package prog2.lab4_mail.Service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import prog2.lab4_mail.entity.Label;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.LabelRepository;

@Service
public class LabelService {
    private final LabelRepository labelRepository;

    public LabelService(LabelRepository labelRepository){
        this.labelRepository = labelRepository;
    }

    public Label createLabel(Long userId, String name) {

        if (labelRepository.existsByUserIdAndName(userId, name)) {
            throw new IllegalArgumentException("Label already exists");
        }

        Label label = Label.Builder()
                .name(name)
                .type(LabelType.USER)
                .user(new User(userId))
                .build();

        return labelRepository.save(label);
    }

    public Label getLabel(Long userId, String name) {
        return labelRepository
                .findByUserIdAndName(userId, name)
                .orElseThrow(() -> new NotFoundException("Label not found"));
    }

    @Transactional
    public void deleteLabel(Long userId, Long labelId) {

        Label label = labelRepository.findById(labelId)
                .orElseThrow(() -> new NotFoundException("Label not found"));

        if (!label.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Not your label");
        }

        label.getMails().clear(); // join table cleanup
        labelRepository.delete(label);
    }

    @Transactional
    public void addMailToLabel(Long labelId, Mail mail) {

        Label label = labelRepository.findById(labelId)
                .orElseThrow(() -> new NotFoundException("Label not found"));

        label.addMail(mail);
    }
}
