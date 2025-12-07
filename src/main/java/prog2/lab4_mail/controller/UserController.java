package prog2.lab4_mail.controller;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.UserRepository;
import java.util.List;

@RestController()
@RequestMapping("/user")
public class UserController {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MailRepository mailRepository;

    @PostMapping("/register")
    public User addUser(@RequestBody User user) {
        return userRepository.save(user);
    }

    @DeleteMapping("/deleteUser")
    public ResponseEntity<String> delete(@RequestBody Long userId) {
        userRepository.deleteById(userId);
        return ResponseEntity.ok("removed");
    }


    @GetMapping("/getAll")
    public List<User> getAll() {
        return userRepository.findAll();
    }
}



