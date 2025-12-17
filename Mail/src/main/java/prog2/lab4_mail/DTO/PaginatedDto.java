package prog2.lab4_mail.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import prog2.lab4_mail.entity.Mail;

import java.util.List;
@AllArgsConstructor
@NoArgsConstructor
@Data
public class PaginatedDto {
    private List<Mail> mails;
    private int totalPages;
}
