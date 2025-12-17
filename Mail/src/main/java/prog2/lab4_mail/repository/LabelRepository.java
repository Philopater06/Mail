package prog2.lab4_mail.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import prog2.lab4_mail.entity.Label;

@Repository
public interface LabelRepository extends JpaRepository<Label, Long> {

    public List<Label> findByUser_UserId(Long userId);

    public Optional<Label> findByUser_UserIdAndLabelName(Long userId, String name);

    public boolean existsByUser_UserIdAndLabelName(Long userId, String name);
}