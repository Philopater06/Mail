package prog2.lab4_mail.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class MailRequestDto {
    private String body;
    private String subject;
    private String senderEmail;
    private Boolean isDraft;
    private List<String> receiverEmails;
    private LocalDateTime createdDate;
    private Long priority;
    private byte[] data;



}
