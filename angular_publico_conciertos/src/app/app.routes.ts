import { Routes } from '@angular/router';
import { ListaConciertosComponent } from './components/lista-conciertos/lista-conciertos.component';
import { DetalleConciertoComponent } from './components/detalle-concierto/detalle-concierto.component';
import { ComprarEntradasComponent } from './components/comprar-entradas/comprar-entradas.component';

export const routes: Routes = [
  { path: '', component: ListaConciertosComponent },
  { path: 'concierto/:id', component: DetalleConciertoComponent },
  { path: 'comprar-entradas/:id', component: ComprarEntradasComponent },
  { path: '**', redirectTo: '' }
];
