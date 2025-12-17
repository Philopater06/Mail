package prog2.lab4_mail.chain.handlers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
//import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthHandler;
//import prog2.lab4_mail.context.AuthContext;
import prog2.lab4_mail.repository.UserRepository;

//import mail.app.auth.chain.AuthHandler;
//import mail.app.auth.context.AuthContext;
//import mail.app.auth.repository.mailUserRepository;

@Component
public class ValidateEmailExistence extends AuthHandler {
    @Autowired
    private UserRepository userRepository;

    @Override
    public boolean handle(UserRequestDto request) {
        if (userRepository.findByEmail((request.getEmailAddress()))!=null){
            request.setAuthenticated(false);
            request.setErrorMSG("Email does not exist");
            return false;
        }

        return handleNext(request);
    }
    
}
