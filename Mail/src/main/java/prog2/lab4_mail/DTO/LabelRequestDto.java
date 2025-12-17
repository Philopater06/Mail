package prog2.lab4_mail.DTO;

public class LabelRequestDto {
    private Long userId;
    private String name;
    private boolean isAuthenticated;
    private String errorMSG;

    public Long getUserId(){
        return userId;
    }

    public void setUserId(Long userId){
        this.userId = userId;
    }

    public String getName(){
        return name;
    }

    public void setName(String labelName){
        this.name = labelName;
    }

    public boolean getIsAuthenticated() {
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