package prog2.lab4_mail.FiltersFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.Service.MailService.*;

import java.util.List;


public class FilterFolder implements FiltersFactory {

    private final String name;
    private final MailService mailService;
    public FilterFolder(MailService mailService,String name) {
        this.mailService = mailService;
        this.name = name;
    }

    @Override
    public List<Mail> filter(Long userId){
        return mailService.getFolder(userId,this.name);
    }


}
