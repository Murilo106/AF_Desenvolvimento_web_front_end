import { TestBed } from '@angular/core/testing';
import { Aluno } from './transacao';
import { Alunos } from '../alunos/alunos';

describe('Alunos', () => {
  let service: Alunos;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Alunos);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
