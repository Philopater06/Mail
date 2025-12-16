package prog2.lab4_mail.chain;

import org.springframework.stereotype.Component;

import prog2.lab4_mail.chain.handlers.*;

@Component
public class AuthChainBuilder {
    private final ValidateEmailHandler validateEmailHandler;
    private final ValidateUniqueEmailHandler validateUniqueEmailHandler;
    private final ValidateEmailExistence validateEmailExistence;
    private final ValidatePasswordHandler validatePasswordHandler;
    private final PasswordStrengthHandler passwordStrengthHandler;

    public AuthChainBuilder(ValidateEmailHandler validateEmailHandler,
                            ValidateUniqueEmailHandler validateUniqueEmailHandler,
                            ValidateEmailExistence validateEmailExistence,
                            ValidatePasswordHandler validatePasswordHandler,
                            PasswordStrengthHandler passwordStrengthHandler) {
        this.validateEmailHandler = validateEmailHandler;
        this.validateUniqueEmailHandler = validateUniqueEmailHandler;
        this.validateEmailExistence = validateEmailExistence;
        this.validatePasswordHandler = validatePasswordHandler;
        this.passwordStrengthHandler = passwordStrengthHandler;
    }

    public AuthHandler buildSignUpChain() {
        validateEmailHandler
            .setNextAuthHandler(validateUniqueEmailHandler)
            .setNextAuthHandler(passwordStrengthHandler);
        return validateEmailHandler;
    }

    public AuthHandler buildLoginChain() {
        validateEmailHandler
            .setNextAuthHandler(validateEmailExistence)
            .setNextAuthHandler(validatePasswordHandler);
        return validateEmailHandler;
    }
}
