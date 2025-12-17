package prog2.lab4_mail.FiltersFactory;

import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Service.MailService;
import prog2.lab4_mail.Service.TrashService;
import prog2.lab4_mail.entity.Mail;

import java.util.List;

public class FilterTrash implements FiltersFactory {
    private final TrashService trashService;
    public FilterTrash(TrashService trashService) {
        this.trashService = trashService;
    }
    @Override
    public List<Mail> filter(Long userId){
        return trashService.getTrashMails(userId);
    }
}
