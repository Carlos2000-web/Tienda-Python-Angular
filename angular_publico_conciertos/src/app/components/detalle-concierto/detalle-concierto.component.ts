import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ConciertosService } from '../../services/conciertos.service';
import { Concierto } from '../../models/concierto.model';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-detalle-concierto',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container py-5">
      <a routerLink="/" class="btn btn-outline-secondary btn-sm mb-4">← Volver a la cartelera</a>

      @if (concierto) {
        <div class="row g-5 align-items-start">
          <!-- CARRUSEL DE IMÁGENES -->
          <div class="col-lg-7">
            <div class="position-relative rounded-4 overflow-hidden shadow bg-dark" style="height: 440px;">
              <img
                [src]="imagenActual"
                class="w-100 h-100"
                style="object-fit: cover;"
                [alt]="concierto.artista">

              @if (concierto.imagenes.length > 1) {
                <button
                  (click)="anterior()"
                  class="btn btn-dark position-absolute top-50 start-0 translate-middle-y ms-3 rounded-circle shadow"
                  style="width: 42px; height: 42px;">
                  ❮
                </button>
                <button
                  (click)="siguiente()"
                  class="btn btn-dark position-absolute top-50 end-0 translate-middle-y me-3 rounded-circle shadow"
                  style="width: 42px; height: 42px;">
                  ❯
                </button>

                <span class="badge bg-dark bg-opacity-75 position-absolute top-0 end-0 m-3">
                  {{ indiceActual + 1 }} / {{ concierto.imagenes.length }}
                </span>

                <div class="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-2">
                  @for (img of concierto.imagenes; track img.id; let i = $index) {
                    <button
                      (click)="indiceActual = i"
                      class="rounded-circle border-0 p-0"
                      style="width: 11px; height: 11px; transition: 0.2s;"
                      [style.background]="i === indiceActual ? '#ffffff' : 'rgba(255,255,255,0.45)'">
                    </button>
                  }
                </div>
              }
            </div>

            <!-- MINIATURAS -->
            @if (concierto.imagenes.length > 1) {
              <div class="d-flex gap-2 mt-3 overflow-auto pb-2">
                @for (img of concierto.imagenes; track img.id; let i = $index) {
                  <img
                    [src]="img.url"
                    (click)="indiceActual = i"
                    class="rounded-3 border"
                    [class.border-primary]="i === indiceActual"
                    [class.border-3]="i === indiceActual"
                    style="width: 95px; height: 68px; object-fit: cover; cursor: pointer;">
                }
              </div>
            }
          </div>

          <!-- INFORMACIÓN DETALLADA -->
          <div class="col-lg-5">
            <div class="card border-0 shadow-sm rounded-4 p-4">
              <div class="mb-2">
                <span
                  class="badge rounded-pill px-3 py-2"
                  [ngClass]="{
                    'bg-success': concierto.estado === 'Programado',
                    'bg-warning text-dark': concierto.estado === 'Agotado',
                    'bg-danger': concierto.estado === 'Cancelado'
                  }">
                  {{ concierto.estado }}
                </span>
              </div>

              <h1 class="fw-bold mb-3">{{ concierto.artista }}</h1>

              <ul class="list-group list-group-flush mb-4">
                <li class="list-group-item px-0 d-flex justify-content-between">
                  <span class="text-muted">Recinto</span>
                  <span class="fw-semibold">{{ concierto.recinto }}</span>
                </li>
                <li class="list-group-item px-0 d-flex justify-content-between">
                  <span class="text-muted">Ciudad</span>
                  <span class="fw-semibold">{{ concierto.ciudad }}</span>
                </li>
                <li class="list-group-item px-0 d-flex justify-content-between">
                  <span class="text-muted">Fecha y hora</span>
                  <span class="fw-semibold">{{ concierto.fecha.replace('T', ' ') }}</span>
                </li>
                <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
                  <span class="text-muted">Precio entrada</span>
                  <span class="fs-4 fw-bold text-primary">{{ concierto.precio_entrada | currency:'EUR' }}</span>
                </li>
              </ul>

              <h6 class="fw-bold">Notas del evento</h6>
              <p class="text-secondary lh-base mb-4">
                {{ concierto.notas || 'No hay notas adicionales para este concierto.' }}
              </p>

              <button
                (click)="mostrarFormulario = !mostrarFormulario"
                class="btn btn-lg w-100 fw-bold"
                [ngClass]="concierto.estado === 'Programado' ? 'btn-primary' : 'btn-secondary'"
                [disabled]="concierto.estado !== 'Programado'">
                {{ concierto.estado === 'Programado' ? (mostrarFormulario ? 'Ocultar Formulario' : 'Comprar Entradas') : 'Entradas No Disponibles (' + concierto.estado + ')' }}
              </button>
            </div>
          </div>
        </div>

        <!-- FORMULARIO DE COMPRA INTEGRADO -->
        @if (mostrarFormulario) {
          <div class="card border-0 shadow-sm rounded-4 p-4 p-md-5 mt-5">
            <h2 class="fw-bold mb-1">Finalizar compra de entradas</h2>
            <p class="text-primary fw-semibold mb-4">
              {{ concierto.artista }} · {{ concierto.recinto }} ({{ concierto.ciudad }})
            </p>

            @if (compraOk) {
              <div class="alert alert-success rounded-3">
                <strong>¡Compra confirmada!</strong> Tu reserva ha sido registrada correctamente y ya aparece en el panel de administración.
              </div>
            }

            @if (compraError) {
              <div class="alert alert-danger rounded-3">
                {{ compraError }}
              </div>
            }

            <form (ngSubmit)="confirmarCompra()">
              <div class="row g-3 align-items-end mb-4">
                <div class="col-md-6">
                  <label class="form-label fw-semibold">Número de entradas</label>
                  <input type="number" class="form-control" name="numEntradas" [(ngModel)]="numEntradas" min="1" max="10" required>
                </div>
                <div class="col-md-6">
                  <div class="border rounded-3 p-2 px-3 d-flex justify-content-between align-items-center bg-light">
                    <span class="text-muted">Total a pagar:</span>
                    <span class="fs-5 fw-bold text-primary">{{ total | currency:'EUR' }}</span>
                  </div>
                </div>
              </div>

              <hr class="my-4">
              <h5 class="fw-bold mb-3">Datos del comprador</h5>

              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label">Nombre</label>
                  <input type="text" class="form-control" name="nombre" [(ngModel)]="nombre" placeholder="Ej. Carlos" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Apellidos</label>
                  <input type="text" class="form-control" name="apellidos" [(ngModel)]="apellidos" placeholder="Ej. Pérez Cemillán" required>
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label">DNI / NIE</label>
                  <input type="text" class="form-control" name="dni" [(ngModel)]="dni" placeholder="12345678A" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Teléfono</label>
                  <input type="tel" class="form-control" name="telefono" [(ngModel)]="telefono" placeholder="600123456" required>
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label">Correo electrónico</label>
                <input type="email" class="form-control" name="correo" [(ngModel)]="correo" placeholder="correo@ejemplo.com" required>
              </div>

              <hr class="my-4">
              <h5 class="fw-bold mb-3">Método de pago</h5>

              <div class="mb-3">
                <label class="form-label">Número de tarjeta (16 dígitos sin espacios)</label>
                <input type="text" class="form-control" name="tarjeta" [(ngModel)]="tarjeta" placeholder="4532015112830366" maxlength="16" required>
              </div>

              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <label class="form-label">Caducidad (MM/AA)</label>
                  <input type="text" class="form-control" name="caducidad" [(ngModel)]="caducidad" placeholder="08/28" maxlength="5" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">CVV</label>
                  <input type="text" class="form-control" name="cvv" [(ngModel)]="cvv" placeholder="123" maxlength="4" required>
                </div>
              </div>

              <div class="d-flex gap-3">
                <button type="submit" class="btn btn-primary btn-lg flex-grow-1 fw-bold" [disabled]="enviando">
                  {{ enviando ? 'Procesando...' : 'Confirmar y pagar ' + (total | currency:'EUR') }}
                </button>
                <button type="button" class="btn btn-outline-secondary btn-lg" (click)="mostrarFormulario = false">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        }
      }
    </div>
  `
})
export class DetalleConciertoComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(ConciertosService);

  concierto?: Concierto;
  indiceActual = 0;

  // Estado del formulario de compra
  mostrarFormulario = false;
  enviando = false;
  compraOk = false;
  compraError = '';

  numEntradas = 1;
  nombre = '';
  apellidos = '';
  dni = '';
  telefono = '';
  correo = '';
  tarjeta = '';
  caducidad = '';
  cvv = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.service.getConciertoById(id).subscribe(data => {
      this.concierto = data;
      this.indiceActual = 0;
    });
  }

  get total(): number {
    return (this.concierto?.precio_entrada || 0) * (this.numEntradas || 1);
  }

  get imagenActual(): string {
    if (!this.concierto || this.concierto.imagenes.length === 0) {
      return 'https://placehold.co/800x500/212529/ffffff?text=' + (this.concierto?.artista || 'Concierto');
    }
    return this.concierto.imagenes[this.indiceActual].url;
  }

  anterior(): void {
    if (!this.concierto) return;
    this.indiceActual = (this.indiceActual - 1 + this.concierto.imagenes.length) % this.concierto.imagenes.length;
  }

  siguiente(): void {
    if (!this.concierto) return;
    this.indiceActual = (this.indiceActual + 1) % this.concierto.imagenes.length;
  }

  confirmarCompra(): void {
    if (!this.concierto) return;

    this.enviando = true;
    this.compraOk = false;
    this.compraError = '';

    const payload = {
      concierto_id: this.concierto.id,
      nombre: this.nombre,
      apellidos: this.apellidos,
      dni: this.dni,
      telefono: this.telefono,
      correo: this.correo,
      num_entradas: this.numEntradas,
      total: this.total
    };

    this.service.crearReserva(payload).subscribe({
      next: () => {
        this.enviando = false;
        this.compraOk = true;
        this.lanzarConfeti();
      },
      error: (err) => {
        console.error(err);
        this.enviando = false;
        this.compraError = 'Error al guardar la reserva en el servidor Flask.';
      }
    });
  }

  lanzarConfeti(): void {
    const duracion = 2000;
    const fin = Date.now() + duracion;

    const intervalo = setInterval(() => {
      if (Date.now() > fin) {
        return clearInterval(intervalo);
      }

      confetti({
        particleCount: 6,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });
    }, 40);
  }
}