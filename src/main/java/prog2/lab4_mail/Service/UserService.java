package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthChainBuilder;
import prog2.lab4_mail.chain.AuthHandler;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.UserRepository;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {
    @Autowired
    private AuthChainBuilder authChainBuilder;
    @Autowired
    private UserRepository userRepository;

    public ResponseEntity<?> addUser(UserRequestDto userDto) {
        // 1. Validate using your Chain of Responsibility
        AuthHandler signUpChain = authChainBuilder.buildSignUpChain();
        boolean valid = signUpChain.handle(userDto);
        if (!valid) return ResponseEntity.badRequest().body("not valid user");

        User newUser = new User.Builder()
                .name(userDto.getFullName())
                .email(userDto.getEmailAddress())
                .password(userDto.getPassword())
                .trash(new ArrayList<>())          // Fixes NullPointerException
                .contacts(new ArrayList<>())       // Fixes NullPointerException
                .labels(new ArrayList<>())         // Fixes NullPointerException
                .sentEmails(new ArrayList<>())     // Fixes NullPointerException
                .receivedEmails(new ArrayList<>()) // Fixes NullPointerException
                .build();

        return ResponseEntity.ok(userRepository.save(newUser));
    }


    public ResponseEntity<String> delete(@RequestBody Long userId) {
        userRepository.deleteById(userId);
        return ResponseEntity.ok("removed");
    }

    public ResponseEntity<?>  login(UserRequestDto userDto){
        AuthHandler LoginChain = authChainBuilder.buildLoginChain();
        boolean valid = LoginChain.handle(userDto);

        if (!valid) return ResponseEntity.badRequest().body("not valid user");

        userDto.setAuthenticated(true);
        return ResponseEntity.ok(userDto);
    }
    public List<User> getAll() {
        return userRepository.findAll();
    }
}
