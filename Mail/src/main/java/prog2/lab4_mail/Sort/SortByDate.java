package prog2.lab4_mail.Sort;

import prog2.lab4_mail.Interfaces.Strategy;
import prog2.lab4_mail.entity.Mail;

import java.util.Comparator;
import java.util.List;

public class SortByDate implements Strategy {
    @Override
    public List<Mail> sort(List<Mail> mails, String order) {
        if (mails == null || mails.isEmpty()) {
            return mails;
        }

        if ("desc".equalsIgnoreCase(order)) {
            mails.sort(Comparator.comparing(Mail::getCreatedDate).reversed());
        } else {
            mails.sort(Comparator.comparing(Mail::getCreatedDate));
        }

        return mails;
    }
}
