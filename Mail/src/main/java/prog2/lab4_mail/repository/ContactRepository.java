package prog2.lab4_mail.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import prog2.lab4_mail.entity.Contact;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {
    List<Contact> findAllByUser_UserId(Long userId);
    boolean existsByUser_UserIdAndEmail(Long userId, String email);
}