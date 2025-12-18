package prog2.lab4_mail.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long userId;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "email_address", nullable = false, unique = true)
    private String email;

    @Column(name = "user_password")
    private String password;

    // --- CONTACTS ---
    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL, mappedBy = "user")
    @JsonIgnore
    @ToString.Exclude
    private List<Contact> contacts;

    // --- LABELS / FOLDERS ---
    @OneToMany(mappedBy = "user")
    @JsonIgnore
    @ToString.Exclude
    private List<Label> labels;

    // --- EMAILS ---
    @OneToMany(mappedBy = "sender", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    @ToString.Exclude
    private List<Mail> sentEmails;

    @ManyToMany(mappedBy = "receivers", cascade = {
            CascadeType.DETACH, CascadeType.MERGE, CascadeType.PERSIST, CascadeType.REFRESH
    }, fetch = FetchType.LAZY)
    @JsonIgnore
    @ToString.Exclude
    private List<Mail> receivedEmails;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    private List<TrashItem> trash;
    
    //For adding Labels to the User.
    public User(Long userId) {
        this.userId = userId;
    }


    // =========================================================
    // 1. The toBuilder() method
    // allows: user.toBuilder().trash(updatedList).build();
    // =========================================================
    public Builder toBuilder() {
        return new Builder()
                .userId(this.userId)
                .name(this.fullName)
                .email(this.email)
                .password(this.password)
                .trash(this.trash)
                // We must copy lists to prevent losing data during updates
                .contacts(this.contacts)
                .labels(this.labels)
                .sentEmails(this.sentEmails)
                .receivedEmails(this.receivedEmails);
    }

    // =========================================================
    // 2. Private Constructor used by Builder
    // =========================================================
    private User(Builder builder) {
        this.userId = builder.userId;
        this.fullName = builder.name;
        this.email = builder.email;
        this.password = builder.password;
        this.trash = builder.trash;
        this.contacts = builder.contacts;
        this.labels = builder.labels;
        this.sentEmails = builder.sentEmails;
        this.receivedEmails = builder.receivedEmails;
    }

    // =========================================================
    // 3. The Builder Class
    // =========================================================
    public static class Builder {
        private Long userId;
        private String name;
        private String email;
        private String password;
        private List<TrashItem> trash;
        private List<Contact> contacts;
        private List<Label> labels;
        private List<Mail> sentEmails;
        private List<Mail> receivedEmails;

        // Setter for ID (Critical for Updates)
        public Builder userId(Long userId) {
            this.userId = userId;
            return this;
        }

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public Builder password(String password) {
            this.password = password;
            return this;
        }

        public Builder trash(List<TrashItem> trash) {
            this.trash = trash;
            return this;
        }

        public Builder contacts(List<Contact> contacts) {
            this.contacts = contacts;
            return this;
        }

        public Builder labels(List<Label> labels) {
            this.labels = labels;
            return this;
        }

        public Builder sentEmails(List<Mail> sentEmails) {
            this.sentEmails = sentEmails;
            return this;
        }

        public Builder receivedEmails(List<Mail> receivedEmails) {
            this.receivedEmails = receivedEmails;
            return this;
        }

        public User build() {
            return new User(this);
        }
    }
}