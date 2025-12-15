package mail.app.auth.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import mail.app.auth.entity.mailUser;

@SpringBootTest
public class mailUserRepositoryTest {

    @Autowired
    private mailUserRepository userRepository;

    @Test
    public void testRepositoryLoads() {
        mailUser user = new mailUser.Builder()
            .name("Test User 2")
            .email("test@example.com")
            .password("password123")
            .build();
        userRepository.save(user);
    }
}
