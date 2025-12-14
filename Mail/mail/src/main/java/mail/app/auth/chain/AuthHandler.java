package mail.app.auth.chain;

import mail.app.auth.context.AuthContext;

public abstract class AuthHandler {
    protected AuthHandler nextHandler;

    public AuthHandler setNextAuthHandler(AuthHandler nextHandler) {
        this.nextHandler = nextHandler;
        return nextHandler;
    }

    public abstract boolean handle(AuthContext context);

    protected boolean handleNext(AuthContext context) {
        if (nextHandler != null) {
            return nextHandler.handle(context);
        }
        return true;
    }
}