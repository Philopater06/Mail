package prog2.lab4_mail.chain;

import prog2.lab4_mail.DTO.UserRequestDto;

public abstract class AuthHandler {
    protected AuthHandler nextHandler;

    public AuthHandler setNextAuthHandler(AuthHandler nextHandler) {
        this.nextHandler = nextHandler;
        return nextHandler;
    }

    public abstract boolean handle(UserRequestDto context);

    protected boolean handleNext(UserRequestDto context) {
        if (nextHandler != null) {
            return nextHandler.handle(context);
        }
        return true;
    }
}