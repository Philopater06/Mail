package mail.app.auth.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mail.app.auth.chain.AuthChainBuilder;
import mail.app.auth.chain.AuthHandler;
import mail.app.auth.context.AuthContext;
import mail.app.auth.entity.mailUser;
import mail.app.auth.repository.mailUserRepository;

@Service
public class AuthService {
    private final AuthChainBuilder authChainBuilder;
    private final mailUserRepository userRepository;

    public AuthService(AuthChainBuilder authChainBuilder, mailUserRepository userRepository) {
        this.authChainBuilder = authChainBuilder;
        this.userRepository = userRepository;
    }

    public AuthContext signUp(AuthContext request) {
        AuthHandler signUpChain = authChainBuilder.buildSignUpChain();
        boolean valid = signUpChain.handle(request);

        if (!valid) return request;

        mailUser newUser = new mailUser.Builder()
            .name(request.getName())
            .email(request.getEmail())
            .password(request.getPassword())
            .build();

        userRepository.save(newUser);
        request.setIsAuthenticated(true);
        return request;
    }

    public AuthContext Login(AuthContext request) {
        AuthHandler LoginChain = authChainBuilder.buildLoginChain();
        boolean valid = LoginChain.handle(request);

        if (!valid) return request;
        
        request.setIsAuthenticated(true);
        return request;
    }
}
