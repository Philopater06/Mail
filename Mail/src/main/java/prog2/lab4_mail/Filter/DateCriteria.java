package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class DateCriteria implements Criteria {
    private String date;

    public DateCriteria(String date) {
        this.date =date;
    }
    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {

        if (mails == null || mails.isEmpty()) {
            return mails;
        }

        List<Mail> dateMails = new ArrayList<>();
        for(Mail mail : mails) {
            if (mail.getCreatedDate().contains(date)) {
                dateMails.add(mail);
            }
        }
        return dateMails;

    }
}
