package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;

import java.util.ArrayList;
import java.util.List;

public class BodyCriteria implements Criteria {
    private String word;
    public BodyCriteria(String word) {
        this.word = word;
    }
    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {

        if (mails == null || mails.isEmpty()) {
            return mails;
        }

        List<Mail> bodyMails = new ArrayList<>();
        for (Mail mail : mails) {
            if(mail.getBody().contains(word)){
                bodyMails.add(mail);
            }
        }
        return bodyMails;
    }
}
