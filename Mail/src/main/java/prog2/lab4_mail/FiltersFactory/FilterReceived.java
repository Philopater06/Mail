package prog2.lab4_mail.FiltersFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;

import java.util.List;


public class FilterReceived implements FiltersFactory {


    private final MailService mailService;
    public FilterReceived(MailService mailService) {
        this.mailService = mailService;
    }

    @Override
    public List<Mail> filter(Long userId){
        return mailService.getReceivedEmails(userId);
    }
}
