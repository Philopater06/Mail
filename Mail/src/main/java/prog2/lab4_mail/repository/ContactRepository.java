package prog2.lab4_mail.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import prog2.lab4_mail.entity.Contact;
import java.util.List;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {
    List<Contact> findAllByUser_UserId(Long userId);

//    List<Contact> findByUserIdAndFirstNameContainingOrUserIdAndLastNameContainingOrUserIdAndEmailContaining(
//            Long userId1, String firstName,
//            Long userId2, String lastName,
//            Long userId3, String email
//    );

    boolean existsByUser_UserIdAndEmail(Long userId, String email);
}