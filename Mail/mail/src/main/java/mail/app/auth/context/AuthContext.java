package mail.app.auth.context;

public class AuthContext {
    private String name;
    private String email;
    private String password;
    private boolean isAuthenticated;
    private String errorMSG;

    public AuthContext(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public AuthContext(String name, String email, String password) {
        this.name = name;
        this.email = email;
        this.password = password;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public boolean isIsAuthenticated() {
        return isAuthenticated;
    }

    public void setIsAuthenticated(boolean isAuthenticated) {
        this.isAuthenticated = isAuthenticated;
    }

    public String getErrorMSG() {
        return errorMSG;
    }

    public void setErrorMSG(String errorMSG) {
        this.errorMSG = errorMSG;
    }

    
}
