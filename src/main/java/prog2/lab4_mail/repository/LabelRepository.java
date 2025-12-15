package prog2.lab4_mail.repository;

import prog2.lab4_mail.entity.Label;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface LabelRepository extends JpaRepository<Label, Long> {
}