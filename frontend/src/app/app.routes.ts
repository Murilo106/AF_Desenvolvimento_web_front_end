import { Routes } from '@angular/router';
import { Transacao } from './services/transacao';
import { TransacoesComponent } from './transacao/transacoes';

export const routes: Routes = [
        {path: '', component: TransacoesComponent}
];
