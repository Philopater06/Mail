package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;

import java.util.ArrayList;
import java.util.List;

public class PriorityCriteria implements Criteria {
    private Long priority;

    public PriorityCriteria(Long priority) {
        this.priority = priority;
    }

    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {
        if (mails == null || mails.isEmpty()) {
            return mails;
        }

        List<Mail> priorityMails = new ArrayList<>();
        for(Mail mail : mails) {
            if (mail.getPriority().equals(priority)) {
                priorityMails.add(mail);
            }
        }
        return priorityMails;
    }
}
