package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;

import java.util.ArrayList;
import java.util.List;

public class FromCriteria implements Criteria {
    private String sender;

    public FromCriteria(String sender) {
        this.sender = sender;
    }
    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {
        if (mails == null || mails.isEmpty()) {
            return mails;
        }

        List<Mail> fromMails = new ArrayList<>();
        for (Mail mail : mails) {
            if(mail.getSender() != null && mail.getSender().getEmail() != null && mail.getSender().getEmail().contains(sender)){
                fromMails.add(mail);
            }
        }
        return fromMails;
    }
}
