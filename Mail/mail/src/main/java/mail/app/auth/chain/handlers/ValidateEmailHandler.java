package mail.app.auth.chain.handlers;

import org.springframework.stereotype.Component;

import mail.app.auth.chain.AuthHandler;
import mail.app.auth.context.AuthContext;

@Component
public class ValidateEmailHandler extends AuthHandler {
    private static final String EMAIL_PATTERN = "^[A-Za-z0-9]+@csedmail\\.com$";
    
    @Override
    public boolean handle(AuthContext request) {
        if (request.getEmail() == null) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Enter your email");
            return false;
        }

        if(!request.getEmail().matches(EMAIL_PATTERN)) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Email must be in the format: <username>@csedmail.com");
            return false;
        }

        return handleNext(request);
    }

}
