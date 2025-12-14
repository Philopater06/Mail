package mail.app.auth.chain.handlers;

import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;

import mail.app.auth.chain.AuthHandler;
import mail.app.auth.context.AuthContext;
import mail.app.auth.repository.mailUserRepository;

@Component
public class ValidatePasswordHandler extends AuthHandler{
    @Autowired
    private mailUserRepository userRepository;

    @Override
    public boolean handle(AuthContext request) {
        if (!request.getPassword().matches(userRepository.findPasswordByEmail(request.getEmail()))) {
            request.setIsAuthenticated(false);
            request.setErrorMSG("Incorrect password");
            return false;
        }

        return handleNext(request);
    }

}
