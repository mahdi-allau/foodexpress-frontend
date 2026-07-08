import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <h1>Il mio carrello</h1>

    @if (cart.voci().length === 0) {
      <p>Il carrello è vuoto. <a routerLink="/">Vai al menu →</a></p>
    } @else {
      <table class="card">
        <thead>
          <tr><th scope="col">Piatto</th><th scope="col">Prezzo</th><th scope="col">Qtà</th><th scope="col">Subtotale</th><th scope="col"></th></tr>
        </thead>
        <tbody>
          @for (v of cart.voci(); track v.piattoId) {
            <tr style="border-top:1px solid var(--bordo);">
              <td>{{ v.nome }}</td>
              <td>{{ v.prezzo | currency:'EUR' }}</td>
              <td>
                <button class="secondario" (click)="cart.imposta(v.piattoId, v.quantita - 1)" aria-label="Diminuisci">−</button>
                <span style="padding:0 .5rem;">{{ v.quantita }}</span>
                <button class="secondario" (click)="cart.imposta(v.piattoId, v.quantita + 1)" aria-label="Aumenta">+</button>
              </td>
              <td class="prezzo">{{ v.prezzo * v.quantita | currency:'EUR' }}</td>
              <td><button class="secondario" (click)="cart.rimuovi(v.piattoId)" [attr.aria-label]="'Rimuovi ' + v.nome">Rimuovi</button></td>
            </tr>
          }
        </tbody>
        <tfoot>
          <tr style="border-top:2px solid var(--bordo);">
            <td colspan="3"><strong>Totale piatti</strong></td>
            <td class="prezzo">{{ cart.totale() | currency:'EUR' }}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
      <p class="muted">Il costo di consegna verrà calcolato al checkout in base all'indirizzo.</p>
      <a class="btn" routerLink="/checkout">Procedi al checkout →</a>
    }
  `
})
export class CartComponent {
  constructor(public cart: CartService) {}
}
