package prog2.lab4_mail.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Mail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long mailId;
    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "sender_id",
            referencedColumnName = "userId"
    )
    @JsonIgnore
    private User sender;
    private String subject;
    private String body;
    @ManyToMany(
            fetch = FetchType.LAZY
    )
    @JoinTable(
            name = "mail_receiver_map",
            joinColumns = @JoinColumn(
                    name = "mail_id",
                    referencedColumnName = "mailId"
            ),
            inverseJoinColumns = @JoinColumn(
                    name = "receiver_id",
                    referencedColumnName = "userId"
            )
    )
    private List<User> receiver;
    @ManyToOne
    @JoinColumn(
            name = "folder_id",
            referencedColumnName = "folderId"
    )
    private Folder folder;

    @Column(
            name = "is_draft",
            nullable = false
    )
    private Boolean isDraft;



}
