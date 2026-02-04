import { IsString, MinLength } from 'class-validator';

export class CreateNoteDto {
  @IsString()
  @MinLength(1, { message: 'O Titulo não pode estar vazio' })
  title: string;

  @IsString()
  @MinLength(1, { message: 'O Conteudo não pode estar vazio' })
  content: string;
}
