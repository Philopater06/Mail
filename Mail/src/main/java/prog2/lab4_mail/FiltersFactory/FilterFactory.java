package prog2.lab4_mail.FiltersFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Service.DraftService;
import prog2.lab4_mail.Service.LabelService;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.Service.TrashService;

@Component
public class FilterFactory {

    @Autowired
    private MailService mailService;

    @Autowired
    private DraftService draftService;

    @Autowired
    private TrashService trashService;

    @Autowired
    private LabelService labelService;

  public FiltersFactory filtering(String name){

        if(name.equalsIgnoreCase("draft")){
            return new FilterDraft(draftService);
        }else if(name.equalsIgnoreCase("sent")){
            return new FilterSent(mailService);
        }else if(name.equalsIgnoreCase("received")){
            return new FilterReceived(mailService);
        }else if(name.equalsIgnoreCase("inbox")){
            return new FilterInbox(mailService);
        }else if(name.equalsIgnoreCase("trash")){
            return new FilterTrash(trashService);
        }else{
            return new FilterLabel(labelService,name);
        }
    }
}
