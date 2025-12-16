package prog2.lab4_mail.DTO;

public class LabelRequestDto {
    private Long userId;
    private String name;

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
}