import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div class="container">
        <a class="navbar-brand fw-bold fs-4" routerLink="/">🎵 LiveMusic Tickets</a>
        <span class="navbar-text text-light small">Cartelera Oficial de Conciertos</span>
        <a href="http://localhost:5000" class="btn btn-outline-light btn-sm">Ir a Admin</a>
      </div>
    </nav>
    <main>
      <router-outlet />
    </main>
    <footer class="bg-dark text-secondary text-center py-4 mt-5">
      <div class="container small">
        © 2026 LiveMusic Tickets · Todos los derechos reservados
      </div>
    </footer>
  `
})
export class AppComponent {}
