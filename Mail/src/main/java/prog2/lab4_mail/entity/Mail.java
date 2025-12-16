package prog2.lab4_mail.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder(toBuilder = true)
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
    private List<User> receivers;


    @ManyToOne
    @JoinColumn(
            name = "folder_id",
            referencedColumnName = "folderId"
    )
    private Folder folder;

    @ManyToOne
    @JoinColumn(
            name = "Label_id",
            referencedColumnName = "labelId"
    )
    private Label label;

    @Column(
            name = "is_draft",
            nullable = false
    )
    private Boolean isDraft;

    @Column(nullable = false)
    private String createdDate;

    @Builder.Default
    @Column(columnDefinition = "bigint default 1")
    private Long priority = 1L;


    @OneToMany(
            mappedBy = "mail",
            cascade = CascadeType.ALL,
            fetch = FetchType.LAZY
    )
    private List<Attachment> attachments;


}
