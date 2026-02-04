export type ID = string ;

export interface Note {
  id?: ID;
  title: string;
  content: string;
  attachmentId?: ID;
}
