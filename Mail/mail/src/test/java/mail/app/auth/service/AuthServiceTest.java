package mail.app.auth.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import mail.app.auth.context.AuthContext;

@SpringBootTest
public class AuthServiceTest {
    @Autowired
    private AuthService authService;
    
    @Test
    public void testSignUp() {
        AuthContext request = new AuthContext("Test User", "test@csedmail.com", "Password123");

        authService.signUp(request);
        System.out.println("SignUp Test - isAuthenticated: " + request.isIsAuthenticated());
        System.out.println("SignUp Test - errorMSG: " + request.getErrorMSG());
    }

    @Test
    public void testLogin() {   //Error in the query of findPasswordByEmail
        AuthContext request = new AuthContext("test@csedmail.com", "Password1234");

        authService.Login(request);
        System.out.println("Login Test - isAuthenticated: " + request.isIsAuthenticated());
        System.out.println("Login Test - errorMSG: " + request.getErrorMSG());
    }
}
