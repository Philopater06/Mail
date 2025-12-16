package prog2.lab4_mail.entity;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
public class Label {
    @Id
    @GeneratedValue
    private Long labelId;

    @Column(name = "label_name", nullable = false)
    private String labelName;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "user_id",
        referencedColumnName="userId",
        nullable = false
    )
    private User user;

    @OneToMany(
        mappedBy = "label",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<Mail> mail = new ArrayList<>();

    public Label(){
    }

    public Label(Builder builder){
        this.labelName = builder.labelName;
        this.user = builder.user;
        this.mail = builder.mail;   
    }

    public void addMail(Mail mail) {
        this.mail.add(mail);
        mail.setLabel(this);
    }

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

     public static class Builder{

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