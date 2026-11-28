import { Component, OnInit, inject } from '@angular/core';
import { TransacoesService, Transacao } from '../services/transacao';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-transacoes',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './transacoes.html',
  styleUrl: './transacoes.css'
})
export class TransacoesComponent implements OnInit {
  private api = inject(TransacoesService);

  transacoes: Transacao[] = [];
  carregando = false;
  erro = '';
  saldoTotal = 0; // Agora é uma variável direta

  descricao = '';
  valor: number | null = null;
  tipo: 'receita' | 'despesa' = 'receita';
  categoria = '';
  data = '';

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.carregando = true;
    this.api.listar().subscribe({
      next: dados => { 
        this.transacoes = dados; 
        this.carregando = false; 
        this.calcularSaldo(); // Calcula o saldo logo que os dados chegam
      },
      error: e => { 
        this.erro = e.message; 
        this.carregando = false; 
      }
    });
  }

  calcularSaldo() {
    if (!this.transacoes || this.transacoes.length === 0) {
      this.saldoTotal = 0;
      return;
    }

    this.saldoTotal = this.transacoes.reduce((acc, t) => {
      const valorNumerico = Number(t.valor) || 0;
      const tipoTransacao = t.tipo ? t.tipo.toLowerCase().trim() : '';

      if (tipoTransacao === 'receita') {
        return acc + valorNumerico;
      } else if (tipoTransacao === 'despesa') {
        return acc - valorNumerico;
      }
      return acc;
    }, 0);
  }

  criar() {
    if (!this.descricao || this.valor == null || !this.categoria || !this.data) return;

    const nova: Transacao = {
      descricao: this.descricao,
      valor: Number(this.valor),
      tipo: this.tipo,
      categoria: this.categoria,
      data: this.data
    };

    this.api.criar(nova).subscribe({
      next: () => {
        this.descricao = ''; 
        this.valor = null; 
        this.categoria = ''; 
        this.data = '';
        this.carregar(); // Recarrega e recalcula o saldo automaticamente
      },
      error: e => console.error('Erro retornado pela API:', e)
    });
  }

  excluir(id?: string) {
    if (!id) return;
    this.api.excluir(id).subscribe({
      next: () => this.carregar(),
      error: e => this.erro = e.message
    });
  }
}