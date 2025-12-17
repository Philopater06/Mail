package prog2.lab4_mail.chain.handlers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthHandler;
import prog2.lab4_mail.repository.UserRepository;
import prog2.lab4_mail.entity.User;

import java.util.Optional;

@Component
public class ValidateEmailExistence extends AuthHandler {
    @Autowired
    private UserRepository userRepository;

    @Override
    public boolean handle(UserRequestDto request) {
        System.out.println(this.getClass().getSimpleName() + " EMAIL=" + request.getEmail());
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
            
        if (userOpt.isEmpty()) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Email does not exist");
            return false;
        }
        
        return handleNext(request);
        
    }
    
}
