package prog2.lab4_mail.Filter;

import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.entity.Mail;

import java.util.List;

public class AndCriteria implements Criteria {

    private List<Criteria> criteriaList;

    public AndCriteria(List<Criteria> criteriaList) {
        this.criteriaList = criteriaList;
    }

    @Override
    public List<Mail> meetCriteria(List<Mail> mails) {
        for(Criteria criteria : criteriaList) {
            mails=criteria.meetCriteria(mails);
        }
        return mails;
    }
}
