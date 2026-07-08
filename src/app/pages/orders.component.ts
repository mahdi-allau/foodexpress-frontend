import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Ordine } from '../models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <h1>I miei ordini</h1>
    @if (feedback()) { <p class="alert successo" role="status">{{ feedback() }}</p> }

    @if (ordini().length === 0) {
      <p>Non hai ancora effettuato ordini. <a routerLink="/">Vai al menu →</a></p>
    } @else {
      @for (o of ordini(); track o.id) {
        <div class="card" style="margin-bottom:1rem;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;">
            <h3 style="margin:0;">Ordine #{{ o.id }}</h3>
            <span class="muted">{{ o.dataOrdine | date:'dd/MM/yyyy HH:mm' }} · {{ o.stato }}</span>
          </div>
          <p class="muted">Consegna a {{ o.indirizzoConsegna }}, {{ o.cittaConsegna }}
            · {{ o.distanzaKm }} km · ~{{ o.tempoStimatoMin }} min</p>
          <ul>
            @for (v of o.voci; track v.nomePiatto) {
              <li>{{ v.quantita }}× {{ v.nomePiatto }} ({{ v.prezzoUnitario | currency:'EUR' }})</li>
            }
          </ul>
          <p>
            Piatti: {{ o.subtotale | currency:'EUR' }} ·
            @if (o.sconto > 0) { Sconto: −{{ o.sconto | currency:'EUR' }} · }
            Consegna: {{ o.costoConsegna | currency:'EUR' }} ·
            <strong class="prezzo">Totale: {{ o.totale | currency:'EUR' }}</strong> ·
            <span>+{{ o.puntiGuadagnati }} punti</span>
          </p>
          <p class="muted">
            Pagamento: {{ o.metodoPagamento === 'CARTA' ? '💳 Carta' : (o.metodoPagamento === 'CONTANTI' ? '💵 Contanti alla consegna' : '—') }}
            @if (o.codiceVoucher) { · Voucher {{ o.codiceVoucher }} }
          </p>
        </div>
      }
    }
  `
})
export class OrdersComponent implements OnInit {
  ordini = signal<Ordine[]>([]);
  feedback = signal('');

  constructor(private api: ApiService, private router: Router) {
    const st = this.router.getCurrentNavigation()?.extras.state as { feedback?: string } | undefined;
    if (st?.feedback) this.feedback.set(st.feedback);
  }

  ngOnInit(): void {
    this.api.mieiOrdini().subscribe(o => this.ordini.set(o));
  }
}
