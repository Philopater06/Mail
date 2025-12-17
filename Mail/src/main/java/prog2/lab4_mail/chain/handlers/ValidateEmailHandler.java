package prog2.lab4_mail.chain.handlers;

import org.springframework.stereotype.Component;

import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.chain.AuthHandler;

@Component
public class ValidateEmailHandler extends AuthHandler {
    private static final String EMAIL_PATTERN = "^[A-Za-z0-9]+@csedmail\\.com$";
    
    @Override
    public boolean handle(UserRequestDto request) {
        System.out.println(this.getClass().getSimpleName() + " EMAIL=" + request.getEmail());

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
