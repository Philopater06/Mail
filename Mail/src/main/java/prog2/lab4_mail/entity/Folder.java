package prog2.lab4_mail.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Folder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long folderId;

    private String folderName;

    @ManyToOne
    @JoinColumn(
            name = "owner_id",
            referencedColumnName = "userId")
    private User owner;

//    @OneToMany(
//            mappedBy = "folder"
//    )
//    @JsonIgnoreProperties
//    private List<Mail> mails;
}