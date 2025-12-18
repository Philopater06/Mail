package prog2.lab4_mail.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
//@AllArgsConstructor
//@NoArgsConstructor
//@Builder(toBuilder = true)
@Table(name = "label", uniqueConstraints = {
  @UniqueConstraint(columnNames = {"label_name", "user_id"})
})
public class Label {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long labelId;

//  @Column(name = "label_name", nullable = false,unique = true)
  @Column(name = "label_name", nullable = false)
  private String labelName;

  @ManyToOne
  @JoinColumn(
    name = "user_id",
    referencedColumnName="userId"
  )
  private User user;

  @ManyToMany(mappedBy = "label", cascade = {CascadeType.DETACH, CascadeType.MERGE, CascadeType.PERSIST, CascadeType.REFRESH})
  @JsonIgnore
  private List<Mail> mail = new ArrayList<>();

  public Label(){
  }

  public Label(Builder builder){
    this.labelName = builder.labelName;
    this.user = builder.user;
    this.mail = builder.mail;
  }

//  public void addMail(Mail mail) {
//    this.mail.add(mail);
//    mail.setLabel(this);
//  }

  public void removeMail(Mail mail) {
    this.mail.remove(mail);
    mail.setLabel(null);
  }

  public Long getLabelId() {
    return labelId;
  }

  public String getLabelName() {
    return labelName;
  }

  public void setLabelName(String labelName) {
    this.labelName = labelName;
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public List<Mail> getMail() {
    return mail;
  }

  public void setMail(List<Mail> mail) {
    this.mail = mail;
  }

  public static class Builder {

    private String labelName;
    private User user;
    private List<Mail> mail;

    public Builder() {
    }

    public Builder labelName(String labelName) {
      this.labelName = labelName;
      return this;
    }

    public Builder user(User user) {
      this.user = user;
      return this;
    }

    public Builder mail(List<Mail> mail) {
      this.mail = mail;
      return this;
    }

    public Label build() {
      return new Label(this);
    }
  }
}
