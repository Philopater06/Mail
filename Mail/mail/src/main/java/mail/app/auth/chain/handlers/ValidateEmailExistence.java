package mail.app.auth.chain.handlers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import mail.app.auth.chain.AuthHandler;
import mail.app.auth.context.AuthContext;
import mail.app.auth.repository.mailUserRepository;

@Component
public class ValidateEmailExistence extends AuthHandler {
    @Autowired
    private mailUserRepository userRepository;

    @Override
    public boolean handle(AuthContext request) {
        if (!userRepository.existsByEmail(request.getEmail())) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Email does not exist");
            return false;
        }

        return handleNext(request);
    }
    
}
