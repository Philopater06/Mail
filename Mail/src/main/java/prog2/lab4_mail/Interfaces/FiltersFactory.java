package prog2.lab4_mail.Interfaces;

import prog2.lab4_mail.entity.Mail;
import java.util.List;

public interface FiltersFactory {
    List<Mail> filter(Long userId);
}
