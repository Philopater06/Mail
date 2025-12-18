package prog2.lab4_mail.repository;

import prog2.lab4_mail.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    public User findByUserId(Long id);
    public Optional<User> findByEmail(String email);
  public boolean existsByEmail(String email);

}
