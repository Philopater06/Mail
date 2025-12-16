package prog2.lab4_mail.Service;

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
    private final AuthChainBuilder authChainBuilder;
    private final UserRepository userRepository;

    public UserService(AuthChainBuilder authChainBuilder, UserRepository userRepository) {
        this.authChainBuilder = authChainBuilder;
        this.userRepository = userRepository;
    }

    public ResponseEntity<?> signUp(UserRequestDto request) {
        AuthHandler signUpChain = authChainBuilder.buildSignUpChain();
        boolean valid = signUpChain.handle(request);

        if (!valid) return ResponseEntity.badRequest().body("not valid user");

        User newUser = new User.Builder()
            .name(request.getName())
            .email(request.getEmail())
            .password(request.getPassword())
            .build();

        userRepository.save(newUser);
        request.setIsAuthenticated(true);
        return ResponseEntity.ok(userRepository.save(newUser));
    }

    public ResponseEntity<?> Login(UserRequestDto request) {
        AuthHandler LoginChain = authChainBuilder.buildLoginChain();
        boolean valid = LoginChain.handle(request);

        if (!valid) return ResponseEntity.badRequest().body("not valid user");
        
        request.setIsAuthenticated(true);
        return ResponseEntity.ok(request);
    }

    public ResponseEntity<String> delete(@RequestBody Long userId) {
        userRepository.deleteById(userId);
        return ResponseEntity.ok("removed");
    }

    public List<User> getAll() {
        return userRepository.findAll();
    }
}
