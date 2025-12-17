package prog2.lab4_mail.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import prog2.lab4_mail.entity.TrashItem;

@Repository
public interface TrashItemRepository extends JpaRepository <TrashItem, Long>{

}
