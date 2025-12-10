package prog2.lab4_mail.Interfaces;

import prog2.lab4_mail.entity.Mail;

import java.util.List;

public interface Criteria {
    public List<Mail> meetCriteria(List<Mail> mails);
}
