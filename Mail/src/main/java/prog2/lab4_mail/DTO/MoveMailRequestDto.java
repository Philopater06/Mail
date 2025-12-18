package prog2.lab4_mail.DTO;

import lombok.Data;

import java.util.List;

@Data
public class MoveMailRequestDto {
  private Long mailId;
  private Long oldLabelId;
  private Long newLabelId;
  private List<Long> mailIds;
}
