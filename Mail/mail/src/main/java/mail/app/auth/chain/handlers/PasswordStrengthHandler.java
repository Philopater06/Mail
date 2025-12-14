package mail.app.auth.chain.handlers;

import org.springframework.stereotype.Component;

import mail.app.auth.chain.AuthHandler;
import mail.app.auth.context.AuthContext;

@Component
public class PasswordStrengthHandler extends AuthHandler {
    @Override
    public boolean handle(AuthContext request) {
        String password = request.getPassword();
        if (password == null) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("You have to enter your password");
            return false;
        }
        if (password.length() < 8) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Password must be at least 8 characters long");
            return false;
        }
        if (!password.matches(".*[A-Z].*")) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Password must contain at least one uppercase letter");
            return false;
        }
        if (!password.matches(".*[a-z].*")) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Password must contain at least one lowercase letter");
            return false;
        }
        if (!password.matches(".*\\d.*")) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Password must contain at least one digit");
            return false;
        }

        return handleNext(request);
    }



}
