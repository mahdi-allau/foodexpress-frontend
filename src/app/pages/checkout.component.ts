import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { StimaConsegna, CheckoutResponse, VoucherResult, MetodoPagamento } from '../models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h1>Checkout</h1>

    <!-- Conferma ordine -->
    @if (esito(); as r) {
      <div class="card">
        <h2>✅ Ordine #{{ r.ordine.id }} confermato!</h2>
        <p>Grazie {{ r.ordine.nomeCliente }}! Consegna a {{ r.ordine.indirizzoConsegna }}, {{ r.ordine.cittaConsegna }}
          (~{{ r.ordine.tempoStimatoMin }} min).</p>
        <p>Pagamento: <strong>{{ r.ordine.metodoPagamento === 'CARTA' ? 'Carta' : 'Contanti alla consegna' }}</strong>
          @if (r.ordine.codiceVoucher) { · Voucher <strong>{{ r.ordine.codiceVoucher }}</strong> (−{{ r.ordine.sconto | currency:'EUR' }}) }
        </p>
        <p class="prezzo">Totale: {{ r.ordine.totale | currency:'EUR' }}</p>
        @if (r.ospite) {
          <p class="muted"><a routerLink="/register">Registrati</a> per accumulare punti fedeltà!</p>
        } @else {
          <p class="alert successo">Hai guadagnato {{ r.ordine.puntiGuadagnati }} punti fedeltà (totale {{ r.puntiFedelta }}, livello {{ r.livello }}).
            @if (r.nuoviBadge.length) { 🏅 Nuovo badge: {{ r.nuoviBadge.join(', ') }}! }
          </p>
        }
        <a class="btn" routerLink="/">Torna al menu</a>
      </div>
    } @else if (cart.voci().length === 0) {
      <p>Il carrello è vuoto. <a routerLink="/">Vai al menu →</a></p>
    } @else {
      <form class="card" (ngSubmit)="conferma()" #f="ngForm" novalidate>
        <h2 style="display:block;">Dati di consegna</h2>
        @if (!auth.isLoggato()) {
          <div class="campo">
            <label for="nome">Il tuo nome</label>
            <input id="nome" name="nome" [(ngModel)]="nomeCliente" required placeholder="Es. Giulia Bianchi">
          </div>
        }
        <div class="campo">
          <label for="ind">Indirizzo (via e numero)</label>
          <input id="ind" name="ind" [(ngModel)]="indirizzo" required placeholder="Es. Corso Ercole I d'Este 32">
        </div>
        <div class="campo">
          <label for="citta">Città</label>
          <input id="citta" name="citta" [(ngModel)]="citta" required placeholder="Es. Ferrara">
        </div>
        <button type="button" class="secondario" (click)="calcolaStima()" [disabled]="!indirizzo || !citta || stimando()">
          {{ stimando() ? 'Calcolo…' : 'Calcola consegna' }}
        </button>

        @if (stima(); as s) {
          <p class="alert successo" role="status" style="margin-top:.7rem;">
            📍 Distanza: <strong>{{ s.distanzaKm }} km</strong> ·
            ⏱️ Tempo stimato: <strong>{{ s.tempoStimatoMin }} min</strong> ·
            🛵 Consegna: <strong>{{ s.costoConsegna | currency:'EUR' }}</strong>
            @if (!s.indirizzoTrovato) { <br><span class="muted">(indirizzo non trovato con precisione: usata una stima predefinita)</span> }
          </p>
        }
        @if (erroreStima()) { <p class="alert errore" role="alert" style="margin-top:.7rem;">{{ erroreStima() }}</p> }

        <!-- Voucher -->
        <h2 style="display:block;margin-top:1.5rem;">Voucher sconto</h2>
        <div style="display:flex;gap:.5rem;align-items:flex-end;flex-wrap:wrap;">
          <div class="campo" style="flex:1;min-width:180px;margin-bottom:0;">
            <label for="voucher">Codice voucher</label>
            <input id="voucher" name="voucher" [(ngModel)]="codiceVoucher" placeholder="Es. BENVENUTO10" [disabled]="!!sconto()">
          </div>
          @if (!sconto()) {
            <button type="button" class="secondario" (click)="applicaVoucher()" [disabled]="!codiceVoucher || verificaVoucher()">Applica</button>
          } @else {
            <button type="button" class="secondario" (click)="rimuoviVoucher()">Rimuovi</button>
          }
        </div>
        @if (voucherErrore()) { <p class="alert errore" role="alert">{{ voucherErrore() }}</p> }
        @if (sconto(); as s) { <p class="alert successo">Voucher "{{ s.codice }}" applicato: −{{ s.sconto | currency:'EUR' }} ({{ s.descrizione }})</p> }
        <p class="muted">Prova: <code>BENVENUTO10</code> (10%), <code>SCONTO5</code> (5€ sopra 15€), <code>FOOD20</code> (20% sopra 25€).</p>

        <!-- Metodo di pagamento -->
        <h2 style="display:block;margin-top:1.5rem;">Metodo di pagamento</h2>
        <div role="radiogroup" aria-label="Metodo di pagamento" style="display:flex;gap:1rem;flex-wrap:wrap;">
          <label class="metodo" [class.sel]="metodoPagamento==='CONTANTI'">
            <input type="radio" name="metodo" value="CONTANTI" [(ngModel)]="metodoPagamento"> 💵 Contanti alla consegna
          </label>
          <label class="metodo" [class.sel]="metodoPagamento==='CARTA'">
            <input type="radio" name="metodo" value="CARTA" [(ngModel)]="metodoPagamento"> 💳 Carta
          </label>
        </div>

        @if (metodoPagamento === 'CARTA') {
          <div class="card" style="margin-top:1rem;background:#faf7f5;">
            <p class="muted">Pagamento con carta (simulato – nessun dato viene memorizzato).</p>
            <div class="campo">
              <label for="cc">Numero carta</label>
              <input id="cc" name="cc" [(ngModel)]="carta.numero" inputmode="numeric" maxlength="19" placeholder="1234 5678 9012 3456" [required]="metodoPagamento==='CARTA'">
            </div>
            <div style="display:flex;gap:1rem;flex-wrap:wrap;">
              <div class="campo" style="flex:1;min-width:120px;">
                <label for="exp">Scadenza</label>
                <input id="exp" name="exp" [(ngModel)]="carta.scadenza" placeholder="MM/AA" [required]="metodoPagamento==='CARTA'">
              </div>
              <div class="campo" style="flex:1;min-width:100px;">
                <label for="cvv">CVV</label>
                <input id="cvv" name="cvv" [(ngModel)]="carta.cvv" inputmode="numeric" maxlength="4" placeholder="123" [required]="metodoPagamento==='CARTA'">
              </div>
            </div>
          </div>
        }

        <!-- Riepilogo -->
        <div class="card" style="margin-top:1.5rem;background:#fff8f3;">
          <div class="riga"><span>Piatti</span><span>{{ cart.totale() | currency:'EUR' }}</span></div>
          @if (sconto(); as s) { <div class="riga"><span>Sconto voucher</span><span>−{{ s.sconto | currency:'EUR' }}</span></div> }
          <div class="riga"><span>Consegna</span><span>{{ consegna() ? (consegna() | currency:'EUR') : 'da calcolare' }}</span></div>
          <div class="riga totale"><span>Totale</span><span class="prezzo">{{ totaleFinale() | currency:'EUR' }}</span></div>
        </div>

        @if (errore()) { <p class="alert errore" role="alert">{{ errore() }}</p> }

        <div style="margin-top:1rem;">
          <button type="submit" [disabled]="caricamento || f.invalid">
            {{ caricamento ? 'Invio ordine…' : (metodoPagamento === 'CARTA' ? 'Paga e ordina' : 'Conferma ordine') }}
          </button>
          @if (!auth.isLoggato()) { <span class="muted" style="margin-left:.5rem;">Ordine come ospite</span> }
        </div>
      </form>
    }
  `,
  styles: [`
    .metodo { display:flex; align-items:center; gap:.5rem; padding:.7rem 1rem; border:1px solid var(--bordo);
              border-radius:10px; cursor:pointer; font-weight:600; }
    .metodo.sel { border-color: var(--primario, #e64a19); background:#fff3ec; }
    .metodo input { width:auto; }
    .riga { display:flex; justify-content:space-between; padding:.25rem 0; }
    .riga.totale { border-top:1px solid var(--bordo); margin-top:.4rem; padding-top:.5rem; font-weight:700; }
  `]
})
export class CheckoutComponent {
  stima = signal<StimaConsegna | null>(null);
  esito = signal<CheckoutResponse | null>(null);
  sconto = signal<VoucherResult | null>(null);
  voucherErrore = signal('');
  errore = signal('');
  erroreStima = signal('');
  stimando = signal(false);
  verificaVoucher = signal(false);
  caricamento = false;

  nomeCliente = '';
  indirizzo = '';
  citta = 'Ferrara';
  codiceVoucher = '';
  metodoPagamento: MetodoPagamento = 'CONTANTI';
  carta = { numero: '', scadenza: '', cvv: '' };

  constructor(private api: ApiService, public auth: AuthService, public cart: CartService, private router: Router) {}

  consegna(): number {
    return this.stima()?.costoConsegna ?? 0;
  }

  totaleFinale(): number {
    return Math.max(0, this.cart.totale() - (this.sconto()?.sconto ?? 0)) + this.consegna();
  }

  calcolaStima(): void {
    this.erroreStima.set('');
    this.stimando.set(true);
    this.api.stimaConsegna(this.indirizzo, this.citta).subscribe({
      next: s => { this.stima.set(s); this.stimando.set(false); },
      error: () => { this.erroreStima.set('Impossibile calcolare la consegna'); this.stimando.set(false); }
    });
  }

  applicaVoucher(): void {
    this.voucherErrore.set('');
    this.verificaVoucher.set(true);
    this.api.validaVoucher(this.codiceVoucher, this.cart.totale()).subscribe({
      next: v => { this.sconto.set(v); this.verificaVoucher.set(false); },
      error: (e) => { this.voucherErrore.set(e?.error?.errore ?? 'Voucher non valido'); this.verificaVoucher.set(false); }
    });
  }

  rimuoviVoucher(): void {
    this.sconto.set(null);
    this.codiceVoucher = '';
    this.voucherErrore.set('');
  }

  conferma(): void {
    this.errore.set('');
    this.caricamento = true;
    const codice = this.sconto() ? this.codiceVoucher : undefined;
    this.api.checkout(this.cart.perCheckout(), this.indirizzo, this.citta,
                      this.nomeCliente, this.metodoPagamento, codice).subscribe({
      next: (r) => {
        if (!r.ospite) this.auth.aggiornaPunti(r.puntiFedelta, r.livello);
        this.cart.svuota();
        this.esito.set(r);
        this.caricamento = false;
      },
      error: (e) => {
        this.errore.set(e?.error?.errore ?? 'Checkout non riuscito');
        this.caricamento = false;
      }
    });
  }
}
