package prog2.lab4_mail.chain.handlers;

import org.springframework.stereotype.Component;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthHandler;
//import prog2.lab4_mail.context.AuthContext;

//import mail.app.auth.chain.AuthHandler;
//import mail.app.auth.context.AuthContext;

@Component
public class PasswordStrengthHandler extends AuthHandler {
    @Override
    public boolean handle(UserRequestDto request) {
        String password = request.getPassword();
        if (password == null) {
            request.setAuthenticated(false);
            request.setErrorMSG("You have to enter your password");
            return false;
        }
        if (password.length() < 8) {
            request.setAuthenticated(false);
            request.setErrorMSG("Password must be at least 8 characters long");
            return false;
        }
        if (!password.matches(".*[A-Z].*")) {
            request.setAuthenticated(false);
            request.setErrorMSG("Password must contain at least one uppercase letter");
            return false;
        }
        if (!password.matches(".*[a-z].*")) {
            request.setAuthenticated(false);
            request.setErrorMSG("Password must contain at least one lowercase letter");
            return false;
        }
        if (!password.matches(".*\\d.*")) {
            request.setAuthenticated(false);
            request.setErrorMSG("Password must contain at least one digit");
            return false;
        }

        return handleNext(request);
    }



}
