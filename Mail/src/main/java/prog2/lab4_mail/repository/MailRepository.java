package prog2.lab4_mail.repository;

import prog2.lab4_mail.entity.Mail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import prog2.lab4_mail.entity.User;

import java.util.List;

@Repository
public interface MailRepository extends JpaRepository<Mail, Long> {
    public List<Mail> findByReceiversContains(User user);
    public Mail findByMailId(Long mailId);
    public List<Mail> findBySender(User user);

}