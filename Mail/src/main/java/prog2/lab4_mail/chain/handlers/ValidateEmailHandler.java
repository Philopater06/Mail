package prog2.lab4_mail.chain.handlers;

import org.springframework.stereotype.Component;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthHandler;
//import prog2.lab4_mail.context.AuthContext;

//import mail.app.auth.chain.AuthHandler;
//import mail.app.auth.context.AuthContext;

@Component
public class ValidateEmailHandler extends AuthHandler {
    private static final String EMAIL_PATTERN = "^[A-Za-z0-9]+@csedmail\\.com$";
    
    @Override
    public boolean handle(UserRequestDto request) {
        if (request.getEmailAddress() == null) {
            request.setAuthenticated(false);
            request.setErrorMSG("Enter your email");
            return false;
        }

        if(!request.getEmailAddress().matches(EMAIL_PATTERN)) {
            request.setAuthenticated(false);
            request.setErrorMSG("Email must be in the format: <username>@csedmail.com");
            return false;
        }

        return handleNext(request);
    }

}
