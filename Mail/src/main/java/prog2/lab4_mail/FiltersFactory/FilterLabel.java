package prog2.lab4_mail.FiltersFactory;

import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Service.LabelService;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;

import java.util.List;


public class FilterLabel implements FiltersFactory {

    private final String name;
    private final LabelService labelService;
    public FilterLabel(LabelService labelService, String name) {
        this.labelService = labelService;
        this.name = name;
    }

    @Override
    public List<Mail> filter(Long userId){
        return labelService.getLabelMails(userId,this.name);
    }


}
