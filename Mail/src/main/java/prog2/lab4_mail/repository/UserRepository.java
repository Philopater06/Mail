package prog2.lab4_mail.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import prog2.lab4_mail.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    public User findByUserId(Long id);
    public Optional<User> findByEmail(String email);

}