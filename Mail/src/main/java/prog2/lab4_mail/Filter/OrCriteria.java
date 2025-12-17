package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;

import java.util.ArrayList;
import java.util.List;

public class OrCriteria implements Criteria{
    private List<Criteria> criteriaList;

    public OrCriteria(List<Criteria> CriteriaList) {
        this.criteriaList=CriteriaList;
    }

    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {
        List<Mail> AnsCriteria=new ArrayList<>();

        for(Criteria criteria: criteriaList) {
            List<Mail> criteriaMeeted=criteria.meetCriteria(mails);

            for (Mail mail : criteriaMeeted) {
                if(!AnsCriteria.contains(mail)){
                    AnsCriteria.add(mail);
                }
            }
        }

        return AnsCriteria;
    }
}
