import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ID, Note } from '../models/note';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NotesService {
  private API = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getNotes(): Observable<Note[]> {
    console.log('Fetching notes from API');
    return this.http.get<Note[]>(this.API + '/notes');
  }

  createNote(note: Note, file?: File): Observable<Note> {
    console.log('Creating note via API', note);
    const form = new FormData();
    form.append('title', note.title);
    form.append('content', note.content);

    if (file) form.append('file', file);

    return this.http.post<Note>(this.API + '/notes', form);
  }

  updateNote(id: ID, patch: Partial<Note>, file?: File): Observable<Note>{
    const form = new FormData();
    if (patch.title) form.append('title', patch.title);
    if (patch.content) form.append('content', patch.content);
    if (file) form.append('file', file);

    return this.http.patch<Note>(this.API + `/notes/${id}`, form);
  }

  updateAttachment(noteId: ID, file: File): Observable<Note> {
    console.log('Updating attachment for note', noteId);
    const form = new FormData();
    form.append('file', file);

    return this.http.post<Note>(this.API + `/notes/${noteId}/attachment`, form);
  }

  removeNoteAttachment(noteId: ID): Observable<Note> {
    console.log('Removing attachment for note', noteId);
    return this.http.delete<Note>(this.API + `/notes/${noteId}/attachment`);
  }

  deleteNote(id: ID): Observable<void> {
    console.log('Deleting note via API', id);
    return this.http.delete<void>(this.API + `/notes/${id}`);
  }
}
