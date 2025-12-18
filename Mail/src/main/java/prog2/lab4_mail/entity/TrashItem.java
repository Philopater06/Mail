package prog2.lab4_mail.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder(toBuilder = true)
public class TrashItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long trashId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="mail_id")
    @ToString.Exclude
    private Mail mail;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="user_id") 
    @ToString.Exclude
    private User user;

    @Column(
            name="deleted_date"
    )
    private String deletedDate;

}
