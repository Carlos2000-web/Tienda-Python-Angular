import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ConciertosService } from '../../services/conciertos.service';
import { Concierto } from '../../models/concierto.model';

@Component({
  selector: 'app-comprar-entradas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-5" style="max-width: 720px;">
      <a [routerLink]="concierto ? ['/concierto', concierto.id] : '/'" class="btn btn-outline-secondary btn-sm mb-4">
        ← Volver al concierto
      </a>

      @if (!compraCompletada) {
        <div class="card border-0 shadow-sm rounded-4 p-4 p-md-5">
          <h2 class="fw-bold mb-1">Finalizar compra de entradas</h2>
          @if (concierto) {
            <p class="text-primary fw-semibold mb-4">
              {{ concierto.artista }} · {{ concierto.recinto }} ({{ concierto.ciudad }})
            </p>
          }

          <form [formGroup]="compraForm" (ngSubmit)="confirmarCompra()">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label fw-semibold">Número de entradas</label>
                <input type="number" class="form-control" formControlName="cantidad" min="1" max="10">
              </div>
              <div class="col-md-6 d-flex align-items-end">
                <div class="alert alert-light border w-100 mb-0 py-2 d-flex justify-content-between align-items-center">
                  <span class="small text-muted">Total a pagar:</span>
                  <span class="fs-5 fw-bold text-primary">{{ totalPagar | currency:'EUR' }}</span>
                </div>
              </div>

              <hr class="my-4">
              <h5 class="fw-bold mb-2">Datos del comprador</h5>

              <div class="col-md-6">
                <label class="form-label">Nombre</label>
                <input type="text" class="form-control" formControlName="nombre" placeholder="Ej. Carlos">
                @if (compraForm.get('nombre')?.invalid && compraForm.get('nombre')?.touched) {
                  <div class="text-danger small mt-1">Introduce tu nombre.</div>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">Apellidos</label>
                <input type="text" class="form-control" formControlName="apellidos" placeholder="Ej. Pérez Cemillán">
                @if (compraForm.get('apellidos')?.invalid && compraForm.get('apellidos')?.touched) {
                  <div class="text-danger small mt-1">Introduce tus apellidos.</div>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">DNI / NIE</label>
                <input type="text" class="form-control" formControlName="dni" placeholder="12345678A" maxlength="9">
                @if (compraForm.get('dni')?.invalid && compraForm.get('dni')?.touched) {
                  <div class="text-danger small mt-1">8 números y una letra (ej. 12345678A).</div>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">Teléfono</label>
                <input type="tel" class="form-control" formControlName="telefono" placeholder="600123456" maxlength="9">
                @if (compraForm.get('telefono')?.invalid && compraForm.get('telefono')?.touched) {
                  <div class="text-danger small mt-1">Introduce 9 dígitos.</div>
                }
              </div>

              <div class="col-12">
                <label class="form-label">Correo electrónico</label>
                <input type="email" class="form-control" formControlName="email" placeholder="correo@ejemplo.com">
                @if (compraForm.get('email')?.invalid && compraForm.get('email')?.touched) {
                  <div class="text-danger small mt-1">Introduce un correo electrónico válido.</div>
                }
              </div>

              <hr class="my-4">
              <h5 class="fw-bold mb-2">Método de pago</h5>

              <div class="col-12">
                <label class="form-label">Número de tarjeta (16 dígitos sin espacios)</label>
                <input type="text" class="form-control" formControlName="tarjeta" placeholder="4532015112830366" maxlength="16">
                @if (compraForm.get('tarjeta')?.invalid && compraForm.get('tarjeta')?.touched) {
                  <div class="text-danger small mt-1">Introduce los 16 dígitos de la tarjeta.</div>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">Caducidad (MM/AA)</label>
                <input type="text" class="form-control" formControlName="caducidad" placeholder="08/28" maxlength="5">
                @if (compraForm.get('caducidad')?.invalid && compraForm.get('caducidad')?.touched) {
                  <div class="text-danger small mt-1">Formato MM/AA (ej. 08/28).</div>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">CVV</label>
                <input type="password" class="form-control" formControlName="cvv" placeholder="123" maxlength="3">
                @if (compraForm.get('cvv')?.invalid && compraForm.get('cvv')?.touched) {
                  <div class="text-danger small mt-1">3 dígitos del reverso.</div>
                }
              </div>
            </div>

            <div class="d-flex gap-3 mt-4 pt-2">
              <button type="submit" class="btn btn-primary btn-lg flex-grow-1 fw-bold">
                Confirmar y pagar {{ totalPagar | currency:'EUR' }}
              </button>
              <a routerLink="/" class="btn btn-outline-secondary btn-lg">Cancelar</a>
            </div>
          </form>
        </div>
      } @else {
        <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
          <div class="display-4 text-success mb-3">✓</div>
          <h2 class="fw-bold mb-2">¡Compra realizada con éxito!</h2>
          <p class="text-secondary mb-4">
            Hemos enviado tus <strong>{{ compraForm.value.cantidad }}</strong> entrada(s) para
            <strong>{{ concierto?.artista }}</strong> al correo <strong>{{ compraForm.value.email }}</strong>.
          </p>
          <div>
            <a routerLink="/" class="btn btn-primary btn-lg px-4">Volver a la cartelera</a>
          </div>
        </div>
      }
    </div>
  `
})
export class ComprarEntradasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private service = inject(ConciertosService);

  concierto?: Concierto;
  compraForm!: FormGroup;
  compraCompletada = false;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.service.getConciertoById(id).subscribe(data => {
        this.concierto = data;
      });
    }

    this.compraForm = this.fb.group({
      cantidad: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellidos: ['', [Validators.required, Validators.minLength(2)]],
      dni: ['', [Validators.required, Validators.pattern(/^[0-9]{8}[A-Za-z]$/)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]],
      tarjeta: ['', [Validators.required, Validators.pattern(/^[0-9]{16}$/)]],
      caducidad: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/[0-9]{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^[0-9]{3}$/)]]
    });
  }

  get totalPagar(): number {
    const precio = this.concierto?.precio_entrada || 0;
    const cantidad = this.compraForm?.get('cantidad')?.value || 1;
    return precio * cantidad;
  }

  confirmarCompra(): void {
    if (this.compraForm.invalid) {
      this.compraForm.markAllAsTouched();
      return;
    }

    console.log('Compra confirmada:', {
      concierto_id: this.concierto?.id,
      artista: this.concierto?.artista,
      total: this.totalPagar,
      ...this.compraForm.value
    });

    this.compraCompletada = true;
  }
}