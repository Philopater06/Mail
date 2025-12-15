package prog2.lab4_mail.entity;

import jakarta.persistence.*;

@Entity
public class Label {
    @Id
    @GeneratedValue
    private Long labelId;

    @Column(name = "label_name", nullable = false)
    private String labelName;

    @ManyToOne
    @JoinColumn(
        name = "user_id",
        referencedColumnName="userId"
    )
    private User user;

    @OneToMany
    private Mail mail;

    public Label(){
    }

    public Label(Builder builder){
        this.labelName = builder.labelName;
        this.user = builder.user;
        this.mail = builder.mail;
    }

    public Long getLabelId(){
        return this.labelId;
    }

    public static class Builder{
        private String labelName;
        private User user;
        private Mail  mail;

        public Builder labelName(String name){
            this.labelName = name;
            return this;
        }

        public Builder user(User user){
            this.user = user;
            return this;
        }

        public Builder mail(Mail mail){
            this.mail = mail;
            return this;
        }

        public Label build(){
            return new Label(this);
        }
    }
}
