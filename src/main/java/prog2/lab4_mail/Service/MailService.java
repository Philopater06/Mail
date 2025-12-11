package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.DTO.MailFilterDto;
import prog2.lab4_mail.DTO.MailRequestDto;
import prog2.lab4_mail.DTO.SortStrategyDto;
import prog2.lab4_mail.Filter.*;
import prog2.lab4_mail.FiltersFactory.FilterFactory;
import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Sort.SortByDate;
//import prog2.lab4_mail.Sort.SortByDeletedDate;
import prog2.lab4_mail.Sort.SortByPriority;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.TrashItem;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.MailRepository;
import prog2.lab4_mail.repository.TrashItemRepository;
import prog2.lab4_mail.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class MailService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private MailRepository mailRepository;

    @Autowired
    private TrashItemRepository trashItemRepository;

    @Autowired
    @Lazy
    private FilterFactory filterFactory;

    public ResponseEntity<?> addDraft(Long userId, MailRequestDto draft) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Sender not found");
        }
        List<String> receiversMails = draft.getReceiverEmails();
        for(String receiverMail : receiversMails) {
            User u = userRepository.findByEmail(receiverMail).orElse(null);
            if (u == null) {
                return ResponseEntity.badRequest().body("Sender not found");
            }
            if(user.equals(u)){
                return ResponseEntity.badRequest().body("Can't send to the sender");
            }
        }
        Mail mail = Mail.builder()
                .sender(user)
                .body(draft.getBody())
                .subject(draft.getSubject())
                .isDraft(true)
                .createdDate(LocalDateTime.now().toString())
                .priority(draft.getPriority())
                .build();

        if (draft.getReceiverEmails() != null && !draft.getReceiverEmails().isEmpty()) {
            List<User> realReceivers = new ArrayList<>();
            for (String receiverEmail : draft.getReceiverEmails()) {
                User realReceiver = userRepository.findByEmail(receiverEmail)
                        .orElseThrow(() -> new RuntimeException("User not found"));
                if (realReceiver != null) {
                    realReceivers.add(realReceiver);
                }
            }
            mail.setReceivers(realReceivers);
        }

        Mail savedDraft = mailRepository.save(mail);
        return ResponseEntity.ok(savedDraft);
    }

    public ResponseEntity<?> editDraft(Long userId, Long id ,MailRequestDto draft) {
        Mail originalMail = mailRepository.findById(id).orElse(null);
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Sender not found");
        }
        List<String> receiversMails = draft.getReceiverEmails();
        for(String receiverMail : receiversMails) {
            User u = userRepository.findByEmail(receiverMail).orElse(null);
            if (u == null) {
                return ResponseEntity.badRequest().body("Sender not found");
            }
            if(user.equals(u)){
                return ResponseEntity.badRequest().body("Can't send to the sender");
            }
        }
        if(!userId.equals(originalMail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not send a not owned message");
        }
        if(!originalMail.getIsDraft()){
            return ResponseEntity.badRequest().body("Error: You can not edit a sent email");
        }

        List<User> realReceivers = new ArrayList<>();
        if (draft.getReceiverEmails() != null && !draft.getReceiverEmails().isEmpty()) {
            for (String receiverEmail : draft.getReceiverEmails()) {
                User realReceiver = userRepository.findByEmail(receiverEmail)
                        .orElseThrow(() -> new RuntimeException("User not found"));
                if (realReceiver != null) {
                    realReceivers.add(realReceiver);
                }
            }
        }

        Mail updatedMail = originalMail.toBuilder()
                .body(draft.getBody())
                .subject(draft.getSubject())
                .isDraft(true)
                .receivers(realReceivers)
                .priority(draft.getPriority())
                .build();

        mailRepository.save(updatedMail);
        return ResponseEntity.ok(updatedMail);
    }

    public ResponseEntity<?> send(Long userId, Long id) {
        Mail originalMail = mailRepository.findById(id).orElseThrow(() -> new RuntimeException("Mail not found"));
        if(!userId.equals(originalMail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not send a not owned message");
        }
        Mail updatedMail = originalMail.toBuilder()
                .isDraft(false)
                .createdDate(LocalDateTime.now().toString())
                .build();

        if (updatedMail.getReceivers()==null){
            return ResponseEntity.badRequest().body("Select at least one receiver");
        }

        updatedMail.setIsDraft(false);
        mailRepository.save(updatedMail);
        return ResponseEntity.ok(updatedMail);
    }

    public ResponseEntity<?> deleteDraft(Long userId, Long id) {
        Mail mail = mailRepository.findByMailId(id);
        if(!userId.equals(mail.getSender().getUserId())){
            return ResponseEntity.badRequest().body("Error: You can not delete a not owned message");
        }
        mailRepository.delete(mail);
        return ResponseEntity.ok("removed");
    }

    public ResponseEntity<?> deleteEmail(Long userId, Long id) {
        Mail mail = mailRepository.findByMailId(id);
        User user = userRepository.findByUserId(userId);
        if(mail.getIsDraft()){
            return ResponseEntity.ok("this is a draft ");
        }
        Mail updatedMail;
        if( mail.getSender()!=null && !userId.equals(mail.getSender().getUserId()) && !mail.getReceivers().contains(user)){

            return ResponseEntity.badRequest().body("Error: You can not delete a not owned message");
        }

        if(mail.getSender()!=null && userId.equals(mail.getSender().getUserId())){
            updatedMail = mail.toBuilder()
                    .sender(null)
                    .build();
            List<TrashItem> trash=user.getTrash();

            trash.removeIf(trashElement -> trashElement.getMail().equals(mail));
            user.toBuilder().trash(trash).build();
            userRepository.save(user);
            mailRepository.save(updatedMail);
            if(updatedMail.getSender()==null && updatedMail.getReceivers().isEmpty()){
                mailRepository.delete(mail);
                return ResponseEntity.ok("whole email is deleted");
            }
            return ResponseEntity.ok("you been removed as a sender form the email ");
        }
        List<User> updatedReceivers=new ArrayList<>();
        for(User u : mail.getReceivers()){
            if(u!=null && !u.getUserId().equals(userId)){
                updatedReceivers.add(u);
            }
        }
        updatedMail = mail.toBuilder()
                .receivers(updatedReceivers)
                .build();


        if(updatedMail.getSender()==null && updatedMail.getReceivers().isEmpty()){
            List<TrashItem> trash=user.getTrash();
            trash.removeIf(trashElement -> trashElement.getMail().equals(mail));
            user.toBuilder().trash(trash).build();
            userRepository.save(user);
            mailRepository.delete(mail);
            return ResponseEntity.ok("whole email is deleted");
        }
        List<TrashItem> trash=user.getTrash();
        trash.removeIf(trashElement -> trashElement.getMail().equals(mail));
        user.toBuilder().trash(trash).build();
        userRepository.save(user);
        mailRepository.save(updatedMail);
        return ResponseEntity.ok("you been removed as a receiver form the email ");

    }

    public List<Mail> getSentMails(Long userId){
        User user=userRepository.findByUserId(userId);
        List<Mail> allSentMails = user.getSentEmails();
        List<Mail> sentMails = new ArrayList<>();
        for (Mail mail : allSentMails){
            if(!mail.getIsDraft()){
                sentMails.add(mail);
            }
        }
        return sentMails;
    }

    public List<Mail> getReceivedEmails(Long userId){
        User user=userRepository.findByUserId(userId);
        List<Mail> allReceivedMails = user.getReceivedEmails();
        List<Mail> receivedMails = new ArrayList<>();
        for (Mail mail : allReceivedMails){
            if(!mail.getIsDraft()){
                receivedMails.add(mail);
            }
        }
        return receivedMails;
    }

    public List<Mail> getInbox(Long userId){
        List<Mail> sentMails =getSentMails(userId);
        List<Mail> receivedMails = getReceivedEmails(userId);
        List<Mail> userAllMails=new ArrayList<>(sentMails);
        for(Mail mail : receivedMails){
            if(!userAllMails.contains(mail)){
                userAllMails.add(mail);
            }
        }
        return userAllMails;
    }

    public List<Mail> getDraft(Long userId){
        User user=userRepository.findByUserId(userId);
        List<Mail> draftMails = new ArrayList<>();
        List<Mail> allSentMails =user.getSentEmails();
        for(Mail mail : allSentMails){
            if (mail.getIsDraft()){
                draftMails.add(mail);
            }
        }

        return draftMails;
    }

    public List<TrashItem> getTrash(Long userId){
        User user = userRepository.findByUserId(userId);
        return user.getTrash();
    }

    //to be continued
    public List<Mail> getFolder(Long userId, String folder){
        return new ArrayList<>();
    }

    public ResponseEntity<?> filter(Long userId,String type, MailFilterDto filters){
        List<Criteria> criterias = new ArrayList<>();
        SortStrategyDto sorting = filters.getSorting();





        if(filters.getSender() != null && !filters.getSender().isEmpty()){
            criterias.add(new FromCriteria(filters.getSender()));
        }
        if(filters.getReceiver() != null && !filters.getReceiver().isEmpty()){
            criterias.add(new ToCriteria(filters.getReceiver()));
        }
        if(filters.getBody() != null && !filters.getBody().isEmpty()){
            criterias.add(new BodyCriteria(filters.getBody()));
        }
        if(filters.getSubject() != null && !filters.getSubject().isEmpty()){
            criterias.add(new SubjectCriteria(filters.getSubject()));
        }
        if(filters.getPriority()!=0){
            criterias.add(new PriorityCriteria(filters.getPriority()));
        }
        if(filters.getCreatedDate() != null){
            criterias.add(new DateCriteria(filters.getCreatedDate()));
        }

        Criteria andCriteria =new AndCriteria(criterias);

        List<Mail> mails = new ArrayList<>();
        if(type.equalsIgnoreCase("trash")){
            List<TrashItem> trashItems = getTrash(userId);
            for(TrashItem trashItem : trashItems){
                mails.add(trashItem.getMail());
            }
        }else{
            //FilterFactory filterFactory = new FilterFactory();
            // it is a component created at the begining of the spring program start so we cant make a new of it
            FiltersFactory filtersFactory = filterFactory.filtering(type);
            mails = filtersFactory.filter(userId);
        }

        List<Mail> filteredEmails =andCriteria.meetCriteria(mails);

        if(sorting.getMethod().equals("byDate") ) {
            if(type.equalsIgnoreCase("trash")){
                filteredEmails = sortByDeletedDate(filteredEmails,userId,sorting.getSortBy());
            }else{
                filteredEmails = sortByDate(filteredEmails, sorting.getSortBy());
            }
        }
        else if(sorting.getMethod().equals("byPriority") ) {
            filteredEmails = sortByPriority(filteredEmails, sorting.getSortBy());
        }

        return ResponseEntity.ok(filteredEmails);
    }


//
    public ResponseEntity<?> search(Long userId,String type, String word, SortStrategyDto sorting){

        List<Criteria> criterias = new ArrayList<>();
        criterias.add(new FromCriteria(word));
        criterias.add(new ToCriteria(word));
        criterias.add(new DateCriteria(word));
        criterias.add(new SubjectCriteria(word));
        criterias.add(new BodyCriteria(word));

        Criteria orCriteria =new OrCriteria(criterias);

        List<Mail> mails = new ArrayList<>();
        if(type.equalsIgnoreCase("trash")){
            List<TrashItem> trashItems = getTrash(userId);
            for(TrashItem trashItem : trashItems){
                mails.add(trashItem.getMail());
            }
        }else{
            //FilterFactory filterFactory = new FilterFactory();
            // it is a component created at the begining of the spring program start so we cant make a new of it
            FiltersFactory filtersFactory = filterFactory.filtering(type);
            mails = filtersFactory.filter(userId);
        }

        List<Mail> filteredEmails =orCriteria.meetCriteria(mails);

        if(sorting.getMethod().equals("byDate") ) {
            if(type.equalsIgnoreCase("trash")){
                filteredEmails = sortByDeletedDate(filteredEmails,userId ,sorting.getSortBy());
            }else{
                filteredEmails = sortByDate(filteredEmails, sorting.getSortBy());
            }
        }
        else if(sorting.getMethod().equals("byPriority") ) {
            filteredEmails = sortByPriority(filteredEmails, sorting.getSortBy());
        }

        return ResponseEntity.ok(filteredEmails);

    }

    public List<Mail> sortByDate(List<Mail> mails, String order){
        SortByDate dateSort = new SortByDate();
        return dateSort.sort(mails,order);
    }

    public List<Mail> sortByDeletedDate(List<Mail> mails,Long userId,String order){
        List<TrashItem> trashItems = getTrash(userId);
        if ("desc".equalsIgnoreCase(order)) {
            trashItems.sort(Comparator.comparing(TrashItem::getDeletedDate).reversed());
        } else {
            trashItems.sort(Comparator.comparing(TrashItem::getDeletedDate));
        }
        List<Mail> sortedMails = new ArrayList<>();
        for (TrashItem trashItem : trashItems) {
            sortedMails.add(trashItem.getMail());
        }
        //  sortedMails 1 2 3 4 5 6 7 8 9
        //  mails       8 4 3 1 2
        List<Mail> sortedFilterMails =new ArrayList<>();
        for (Mail mail : sortedMails) {
            if(mails.contains(mail)){
                sortedFilterMails.add(mail);
            }
        }

        return sortedFilterMails;
    }

    public List<Mail> sortByPriority(List<Mail> mails, String order){
        SortByPriority prioritySort = new SortByPriority();
        return prioritySort.sort(mails,order);
    }

    public ResponseEntity<?> moveToTrash(Long userId, Long mailId){
        User user=userRepository.findByUserId(userId);
        List<Mail> sentMails=user.getSentEmails();
        List<Mail> receivedMails=user.getReceivedEmails();
        List<Mail> userAllMails=new ArrayList<>(sentMails);
        userAllMails.addAll(receivedMails);
        Mail mail=mailRepository.findByMailId(mailId);

        if(mail==null){
            return ResponseEntity.ok("mail not found");
        }
        List<TrashItem> trashMails = user.getTrash();
        if(!userAllMails.contains(mail)){
            return ResponseEntity.ok("this mail isn't there");
        }else{
            for(TrashItem trashMail :trashMails ){
                if(trashMail.getMail().equals(mail)){
                    return ResponseEntity.ok("this mail is already trashed");
                }
            }
            TrashItem trashMail = TrashItem.builder()
                    .mail(mail)
                    .deletedDate(LocalDateTime.now().toString())
                    .build();
            trashItemRepository.save(trashMail);

            trashMails.add(trashMail);
            user.setTrash(trashMails);
            userRepository.save(user);
            return ResponseEntity.ok("mail is now trashed");
        }
    }

    public ResponseEntity<?> restoreFromTrash(Long userId, Long mailId){
        Mail mail=mailRepository.findByMailId(mailId);
        if(mail==null){
            return ResponseEntity.ok("mail not found");
        }
        User user = userRepository.findByUserId(userId);
        List<TrashItem> trashMails = user.getTrash();
        for(TrashItem trashMail:trashMails){
            if(trashMail.getMail().equals(mail)){
                trashMails.remove(trashMail);
                user.setTrash(trashMails);
                trashItemRepository.delete(trashMail);
                userRepository.save(user);
                return ResponseEntity.ok("mail is now restored");
            }
        }
        return ResponseEntity.ok("mail is not in the trash");

    }
}