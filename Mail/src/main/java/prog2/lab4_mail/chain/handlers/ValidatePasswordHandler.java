package prog2.lab4_mail.chain.handlers;

import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthHandler;
//import prog2.lab4_mail.context.AuthContext;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.UserRepository;

//import mail.app.auth.chain.AuthHandler;
//import mail.app.auth.context.AuthContext;
//import mail.app.auth.repository.mailUserRepository;

@Component
public class ValidatePasswordHandler extends AuthHandler {
    @Autowired
    private UserRepository userRepository;

    @Override
    public boolean handle(UserRequestDto request) {
        User user=userRepository.findByEmail(request.getEmailAddress()).orElse(null);
        if(user==null) return false;
        if (request.getPassword()!=null && !request.getPassword().equals(user.getPassword())) {
            request.setAuthenticated(false);
            request.setErrorMSG("Incorrect password");
            return false;
        }

        return handleNext(request);
    }

}
