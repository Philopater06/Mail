package prog2.lab4_mail.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class MailFilterDto {
    private String body;
    private String sender;
    private String receiver;
    private Long priority;
    private String subject;
    private Boolean attachment;
    private String createdDate;
    private SortStrategyDto sorting;
}
