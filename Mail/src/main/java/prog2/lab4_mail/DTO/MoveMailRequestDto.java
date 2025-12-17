package prog2.lab4_mail.DTO;

import lombok.Data;

@Data
public class MoveMailRequestDto {
  private Long mailId;
  private Long oldLabelId;
  private Long newLabelId;
}
