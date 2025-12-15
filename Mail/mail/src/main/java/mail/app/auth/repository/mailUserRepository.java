package mail.app.auth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import mail.app.auth.entity.mailUser;

@Repository
public interface mailUserRepository extends JpaRepository<mailUser, Long> {
    boolean existsByEmail(String email);
    @Query(
        value = "SELECT s.password FROM maildb.accounts s WHERE s.email = ?1", 
        nativeQuery = true
    )
    String findPasswordByEmail(String email);
}
