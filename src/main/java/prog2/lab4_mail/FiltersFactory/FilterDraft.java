package prog2.lab4_mail.FiltersFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Service.DraftService;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.entity.Mail;

import java.util.List;

public class FilterDraft implements FiltersFactory {



    private final DraftService draftService;
    public FilterDraft(DraftService draftService) {
        this.draftService = draftService;
    }

    @Override
    public List<Mail> filter(Long userId){
        return draftService.getDraft(userId);
    }
}
