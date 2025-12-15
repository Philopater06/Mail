package prog2.lab4_mail.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UserRequestDto {
//    private String fullName;
//    private String emailAddress;
//    private String password;


    private String fullName;
    private String emailAddress;
    private String password;
    private boolean isAuthenticated;
    private String errorMSG;

    public UserRequestDto(String email, String password) {
        this.fullName = email;
        this.password = password;
    }

    public UserRequestDto(String name, String email, String password) {
        this.fullName = name;
        this.emailAddress = email;
        this.password = password;
    }

//    public String getName() {
//        return fullName;
//    }
//
//    public String getEmail() {
//        return emailAddress;
//    }
//
//    public String getPassword() {
//        return password;
//    }
//
//    public boolean isIsAuthenticated() {
//        return isAuthenticated;
//    }
//
//    public void setIsAuthenticated(boolean isAuthenticated) {
//        this.isAuthenticated = isAuthenticated;
//    }
//
//    public String getErrorMSG() {
//        return errorMSG;
//    }
//
//    public void setErrorMSG(String errorMSG) {
//        this.errorMSG = errorMSG;
//    }
//

}
