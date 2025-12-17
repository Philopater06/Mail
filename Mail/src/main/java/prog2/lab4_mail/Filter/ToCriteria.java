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
            for(User user : mail.getReceivers()){
                if(user.getEmail().contains(receiver)) {
                    toMails.add(mail);
                }
            }
        }
        return toMails;
    }
}
