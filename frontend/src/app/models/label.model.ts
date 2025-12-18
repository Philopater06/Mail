export interface Label {
  labelId: number;
  labelName: string;
  user?: any;
  mail?: any[];
}

export interface LabelRequestDto {
  userId: number;
  name: string;
}

export interface MailToLabelRequestDto {
  mailId: number;
}

export interface MoveMailRequestDto {
  mailId?: number;
  oldLabelId: number;
  newLabelId: number;
  mailIds?: number[];
}
