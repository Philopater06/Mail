package prog2.lab4_mail.DTO;

import com.fasterxml.jackson.annotation.JsonProperty;

public class UserRequestDto {
    @JsonProperty("fullName")
    private String fullName;
    @JsonProperty("emailAddress")
    private String emailAddress;
    private String password;
    private boolean isAuthenticated;
    private String errorMSG;
    @JsonProperty("userId")
    private Long userId;

    public UserRequestDto(){
    }

    public UserRequestDto(String email, String password) {
        this.fullName = email;
        this.password = password;
    }

    public UserRequestDto(String name, String email, String password) {
        this.fullName = name;
        this.emailAddress = email;
        this.password = password;
    }

    public String getName() {
        return fullName;
    }

    public void setName(String name){
        this.fullName = name;
    }

    public String getEmail() {
        return emailAddress;
    }

    public void setEmail(String email){
        this.emailAddress = email;emailAddress = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password){
        this.password = password;
    }

    public boolean getIsAuthenticated() {
        return isAuthenticated;
    }

    public Long getUserId() {
      return userId;
    }

    public void setIsAuthenticated(boolean isAuthenticated) {
        this.isAuthenticated = isAuthenticated;
    }
    public void setUserId(Long userId) {
      this.userId = userId;
    }

    public String getErrorMSG() {
        return errorMSG;
    }

    public void setErrorMSG(String errorMSG) {
        this.errorMSG = errorMSG;
    }
}
