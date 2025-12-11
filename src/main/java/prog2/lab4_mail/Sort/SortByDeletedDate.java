//package prog2.lab4_mail.Sort;
//
//import prog2.lab4_mail.Interfaces.Strategy;
//import prog2.lab4_mail.entity.Mail;
//import prog2.lab4_mail.entity.TrashItem;
//
//import java.util.Comparator;
//import java.util.List;
//
//public class SortByDeletedDate {
//
//    public List<TrashItem> sort(List<Mail> mails, String order) {
//        if (mails == null || mails.isEmpty()) {
//            return mails;
//        }
//
//        if ("desc".equalsIgnoreCase(order)) {
//            mails.sort(Comparator.comparing(Mail::getDeletedDate).reversed());
//        } else {
//            mails.sort(Comparator.comparing(Mail::getDeletedDate));
//        }
//
//        return mails;
//    }
//}
