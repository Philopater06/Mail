package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.User;

import java.util.ArrayList;
import java.util.List;

public class ToCriteria implements Criteria {
    private String receiver;
    public ToCriteria(String receiver) {
        this.receiver = receiver;
    }
    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {
        if (mails == null || mails.isEmpty()) {
            return mails;
        }

        List<Mail> toMails = new ArrayList<>();
        for (Mail mail : mails) {
            if(mail.getReceivers() != null) {
                for(User user : mail.getReceivers()){
                    if(user != null && user.getEmail() != null && user.getEmail().contains(receiver)) {
                        toMails.add(mail);
                        break; // Avoid adding same mail multiple times
                    }
                }
            }
        }
        return toMails;
    }
}
