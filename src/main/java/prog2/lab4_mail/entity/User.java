package prog2.lab4_mail.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.util.Pair;

import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder(toBuilder = true)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long userId;

    private String fullName;

    @Column(
            name = "email_address",
            nullable=false,
            unique=true
    )
    private String email;

    @Column(
            name = "user_password"
    )
    private String password;




    // --- CONTACTS ---
    @ManyToMany
    @JoinTable(
            name = "user_contacts_map",
            joinColumns=@JoinColumn(
                    name = "user_id",
                    referencedColumnName = "userId"
            ),
            inverseJoinColumns = @JoinColumn(
                    name = "contact_id",
                    referencedColumnName = "userId"
            )
    )
    @JsonIgnore
    @ToString.Exclude // Critical to prevent crashes
    private List<User> contacts;

    // --- LABELS / FOLDERS ---
    @OneToMany(
            mappedBy = "owner"
    )
    @JsonIgnore
    @ToString.Exclude
    private List<Folder> labels;

    // ================= NEW ADDITIONS =================

    // 1. SENT EMAILS
    // Maps to 'private User sender' in Mail.java
    @OneToMany(
            mappedBy = "sender",
            cascade = CascadeType.ALL,
            fetch = FetchType.LAZY
    )
    @JsonIgnore
    @ToString.Exclude
    private List<Mail> sentEmails;

    // 2. RECEIVED EMAILS
    // Maps to 'private List<User> receiver' in Mail.java
    @ManyToMany(
            mappedBy = "receivers",
            cascade = {
            CascadeType.DETACH,
            CascadeType.MERGE,
            CascadeType.PERSIST,
            CascadeType.REFRESH
    },
    fetch = FetchType.LAZY
    )
    @JsonIgnore
    @ToString.Exclude
    private List<Mail> receivedEmails;

//    @ManyToMany(
//            cascade = {
//                    CascadeType.DETACH,
//                    CascadeType.MERGE,
//                    CascadeType.PERSIST,
//                    CascadeType.REFRESH
//            },
//            fetch = FetchType.LAZY
//    )
//    @JoinTable(
//            name = "user_trash_map",
//            joinColumns=@JoinColumn(
//                    name = "user_id",
//                    referencedColumnName = "userId"
//            ),
//            inverseJoinColumns = @JoinColumn(
//                    name="mail_id",
//                    referencedColumnName = "mailId"
//            )
//    )
//    @JsonIgnore
//    @ToString.Exclude

    @OneToMany( cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    private List<TrashItem> trash;

}