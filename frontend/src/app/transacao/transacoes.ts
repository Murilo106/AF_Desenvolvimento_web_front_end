import { Component, OnInit, inject } from '@angular/core';
import { TransacoesService, Transacao } from '../services/transacao';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BaseChartDirective} from 'ng2-charts';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';

@Component({
  selector: 'app-transacoes',
  standalone: true,
  imports: [FormsModule, CommonModule, BaseChartDirective],
  templateUrl: './transacoes.html',
  styleUrl: './transacoes.css'
})
export class TransacoesComponent implements OnInit {
  private api = inject(TransacoesService);

  transacoes: Transacao[] = [];
  carregando = false;
  erro = '';
  saldoTotal = 0;

  porcentagemReceitas: number = 0;
  porcentagemDespesas: number = 0;

  descricao = '';
  valor: number | null = null;
  tipo: 'receita' | 'despesa' = 'receita';
  categoria = '';
  data = '';

  public pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
      },
    },
  };

  public pieChartData: ChartConfiguration<'pie'>['data'] = {
    labels: ['Receita', 'Despesa'],
    datasets: [{
      data: [0, 0],
      backgroundColor: ['#5cb85c', '#d9534f'],
      hoverBackgroundColor: ['#4cae4c', '#c9302c']
    }]
  };

  public pieChartType: ChartType = 'pie';

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.carregando = true;
    this.api.listar().subscribe({
      next: dados => { 
        this.transacoes = dados; 
        this.carregando = false; 
        this.calcularSaldo();
        this.atualizarGrafico(); 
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

  atualizarGrafico() {
    const totalReceita = this.transacoes
      .filter(t => t.tipo?.toLowerCase() === 'receita')
      .reduce((acc, t) => acc + (Number(t.valor) || 0), 0);

    const totalDespesa = this.transacoes
      .filter(t => t.tipo?.toLowerCase() === 'despesa')
      .reduce((acc, t) => acc + (Number(t.valor) || 0), 0);

    this.pieChartData.datasets[0].data = [totalReceita, totalDespesa];

    const totalGeral = totalReceita + totalDespesa;
    if (totalGeral > 0) {
      this.porcentagemReceitas = Math.round((totalReceita / totalGeral) * 100);
      this.porcentagemDespesas = 100 - this.porcentagemReceitas;
    } else {
      this.porcentagemReceitas = 0;
      this.porcentagemDespesas = 0;
    }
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
        this.carregar(); 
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