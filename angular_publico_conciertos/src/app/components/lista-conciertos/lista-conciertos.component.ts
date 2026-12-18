import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ConciertosService } from '../../services/conciertos.service';
import { Concierto } from '../../models/concierto.model';

@Component({
  selector: 'app-lista-conciertos',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="bg-dark text-white py-5 mb-5" style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);">
      <div class="container text-center">
        <h1 class="display-5 fw-bold">Próximos Conciertos</h1>
        <p class="lead text-white-50 mb-0">Explora las fechas confirmadas, recintos y galerías de cada evento</p>
      </div>
    </section>

    <div class="container pb-5">
      @if (cargando) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
          <p class="mt-2 text-muted">Cargando cartelera...</p>
        </div>
      } @else if (error) {
        <div class="alert alert-danger text-center">
          No se pudo conectar con el servidor Flask (http://localhost:5000). Asegúrate de tenerlo encendido.
        </div>
      } @else {
        <div class="row g-4">
          @for (c of conciertos; track c.id; let i = $index) {
            <div class="col-md-6 col-lg-4">
              <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden event-card">
                <div class="position-relative">
                  <img
                    [src]="c.imagenes.length > 0 ? c.imagenes[0].url : 'https://placehold.co/600x400/212529/ffffff?text=' + c.artista"
                    class="card-img-top"
                    style="height: 230px; object-fit: cover;"
                    [alt]="c.artista">

                  <span
                    class="badge position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill"
                    [ngClass]="{
                      'bg-success': c.estado === 'Programado',
                      'bg-warning text-dark': c.estado === 'Agotado',
                      'bg-danger': c.estado === 'Cancelado'
                    }">
                    {{ c.estado }}
                  </span>

                  <span class="badge bg-dark bg-opacity-75 position-absolute bottom-0 end-0 m-3 fs-6">
                    {{ c.precio_entrada | currency:'EUR' }}
                  </span>
                </div>

                <div class="card-body d-flex flex-column p-4">
                  <h4 class="card-title fw-bold mb-1">{{ c.artista }}</h4>
                  <p class="text-primary fw-semibold small mb-3">
                    📍 {{ c.recinto }} · {{ c.ciudad }}
                  </p>
                  <p class="text-muted small mb-3">
                    🗓️ {{ c.fecha.replace('T', ' ') }}
                  </p>
                  <p class="card-text text-secondary small text-truncate mb-4">
                    {{ c.notas || 'Consulta todos los detalles y galería de imágenes del evento.' }}
                  </p>

                  <a [routerLink]="['/concierto', c.id]" class="btn btn-primary w-100 mt-auto fw-semibold rounded-3">
                    Ver Detalles {{ c.imagenes.length > 1 ? '(' + c.imagenes.length + ' fotos)' : '' }}
                  </a>

                  <p class="contador-reservas text-center text-muted small mt-2 mb-0">
                    👥 <span class="fw-bold text-dark">{{ getReservasSimuladas(i) }}</span> personas han reservado
                  </p>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12 text-center py-5">
              <h5 class="text-muted">No hay conciertos publicados todavía</h5>
              <p class="small text-secondary">Añade conciertos desde el panel de administración en Flask.</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .event-card {
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .event-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12) !important;
    }
    .contador-reservas {
      font-size: 0.85rem;
    }
  `]
})
export class ListaConciertosComponent implements OnInit {
  private service = inject(ConciertosService);
  conciertos: Concierto[] = [];
  cargando = true;
  error = false;

  // Lista de números simulados para cada tarjeta
  private reservasDemo = [142, 89, 215, 64, 178, 312, 95, 127, 204];

  ngOnInit(): void {
    this.service.getConciertos().subscribe({
      next: (data) => {
        this.conciertos = data;
        this.cargando = false;
      },
      error: () => {
        this.error = true;
        this.cargando = false;
      }
    });
  }

  getReservasSimuladas(index: number): number {
    return this.reservasDemo[index % this.reservasDemo.length];
  }
}