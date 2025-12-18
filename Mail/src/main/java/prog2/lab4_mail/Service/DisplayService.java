package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.DTO.MailFilterDto;
import prog2.lab4_mail.DTO.PaginatedDto;
import prog2.lab4_mail.DTO.SortStrategyDto;
import prog2.lab4_mail.Filter.*;
import prog2.lab4_mail.FiltersFactory.FilterFactory;
import prog2.lab4_mail.Interfaces.Criteria;
import prog2.lab4_mail.Interfaces.FiltersFactory;
import prog2.lab4_mail.Sort.SortByDate;
import prog2.lab4_mail.Sort.SortByPriority;
import prog2.lab4_mail.entity.Mail;
import prog2.lab4_mail.entity.TrashItem;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class DisplayService {

    @Autowired
    @Lazy
    private FilterFactory filterFactory;

    @Autowired
    @Lazy
    private TrashService trashService;

    public List<Mail> filterAndSort(Long userId, String type, MailFilterDto filters){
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
        if(filters.getAttachment()){
            criterias.add(new AttachmentCriteria());
        }

        Criteria andCriteria =new AndCriteria(criterias);

        List<Mail> mails = new ArrayList<>();
        if(type.equalsIgnoreCase("trash")){
            List<TrashItem> trashItems = trashService.getTrash(userId);
            for(TrashItem trashItem : trashItems){
                Mail mail = trashItem.getMail();
                mail.setDeletedDate(trashItem.getDeletedDate()); // Set deletedDate for trash items
                mails.add(mail);
            }
        }else{
            //FilterFactory filterFactory = new FilterFactory();
            // it is a component created at the begining of the spring program start so we cant make a new of it
            FiltersFactory filtersFactory = filterFactory.filtering(type);
            mails = filtersFactory.filter(userId);
        }

        List<Mail> filteredSortedMails =andCriteria.meetCriteria(mails);

        if(sorting.getMethod().equals("byDate") ) {
            if(type.equalsIgnoreCase("trash")){
                filteredSortedMails = sortByDeletedDate(filteredSortedMails,userId,sorting.getSortBy());
            }else{
                filteredSortedMails = sortByDate(filteredSortedMails, sorting.getSortBy());
            }
        }
        else if(sorting.getMethod().equals("byPriority") ) {
            filteredSortedMails = sortByPriority(filteredSortedMails, sorting.getSortBy());
        }
        return filteredSortedMails;
    }

    public List<Mail> searchAndSort(Long userId, String type, String word, SortStrategyDto sorting){

        List<Criteria> criterias = new ArrayList<>();
        criterias.add(new FromCriteria(word));
        criterias.add(new ToCriteria(word));
        criterias.add(new DateCriteria(word));
        criterias.add(new SubjectCriteria(word));
        criterias.add(new BodyCriteria(word));

        Criteria orCriteria =new OrCriteria(criterias);

        List<Mail> mails = new ArrayList<>();
        if(type.equalsIgnoreCase("trash")){
            List<TrashItem> trashItems = trashService.getTrash(userId);
            for(TrashItem trashItem : trashItems){
                Mail mail = trashItem.getMail();
                mail.setDeletedDate(trashItem.getDeletedDate()); // Set deletedDate for trash items
                mails.add(mail);
            }
        }else{
            //FilterFactory filterFactory = new FilterFactory();
            // it is a component created at the begining of the spring program start so we cant make a new of it
            FiltersFactory filtersFactory = filterFactory.filtering(type);
            mails = filtersFactory.filter(userId);
        }

        List<Mail> searchedSortedMails =orCriteria.meetCriteria(mails);

        if(sorting.getMethod().equals("byDate") ) {
            if(type.equalsIgnoreCase("trash")){
                searchedSortedMails = sortByDeletedDate(searchedSortedMails,userId ,sorting.getSortBy());
            }else{
                searchedSortedMails = sortByDate(searchedSortedMails, sorting.getSortBy());
            }
        }
        else if(sorting.getMethod().equals("byPriority") ) {
            searchedSortedMails = sortByPriority(searchedSortedMails, sorting.getSortBy());
        }

        return searchedSortedMails;

    }

    public ResponseEntity<?> paginateByFilter(Long userId, String type, MailFilterDto filters, int page) {
        List<Mail> mails = filterAndSort(userId, type, filters);
        int sz = 10;
        int startIndex=sz*(page-1);
        int endIndex = Math.min(mails.size(),startIndex+sz);
        List<Mail> paginatedMails = mails.subList(startIndex,endIndex);

        PaginatedDto paginatedDto = new PaginatedDto(paginatedMails, Math.ceilDiv(mails.size(),sz));
        return ResponseEntity.ok(paginatedDto);
    }

    public  ResponseEntity<?> paginateBySearch(Long userId,String type, String word, SortStrategyDto sorting,int page) {
        List<Mail> mails = searchAndSort(userId,type,word,sorting);
        int sz=10;
        int startIndex=sz*(page-1);
        int endIndex=Math.min(startIndex+sz,mails.size());
        List<Mail> paginatedMails = mails.subList(startIndex,endIndex);
        PaginatedDto paginatedDto = new PaginatedDto(paginatedMails, Math.ceilDiv(mails.size(),sz));
        return ResponseEntity.ok(paginatedDto);

    }

    public List<Mail> sortByDate(List<Mail> mails, String order){
        SortByDate dateSort = new SortByDate();
        return dateSort.sort(mails,order);
    }

    public List<Mail> sortByDeletedDate(List<Mail> mails,Long userId,String order){
        List<TrashItem> trashItems = trashService.getTrash(userId);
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
}
