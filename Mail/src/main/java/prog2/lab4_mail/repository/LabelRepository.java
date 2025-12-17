package prog2.lab4_mail.repository;

import prog2.lab4_mail.entity.Label;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LabelRepository extends JpaRepository<Label, Long> {

//  public List<Label> findByUserId(Long userId);

  Optional<Label> findByUser_UserIdAndLabelName(Long userId, String labelName);

  boolean existsByUser_UserIdAndLabelName(Long userId, String labelName);

  boolean existsByUser_UserIdAndMail_MailId(Long userId, Long mailId);
}
