import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Ordine } from '../models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <h1>Pannello Admin</h1>
    <nav class="admin-tabs" aria-label="Sezioni admin">
      <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">🍽️ Gestione menu</a>
      <a routerLink="/admin/ordini" routerLinkActive="active">📦 Gestione ordini</a>
      <a routerLink="/admin/utenti" routerLinkActive="active">👥 Utenti</a>
      <a routerLink="/admin/impostazioni" routerLinkActive="active">⚙️ Impostazioni</a>
    </nav>

    @if (messaggio()) { <p class="alert successo" role="status">{{ messaggio() }}</p> }
    @if (errore()) { <p class="alert errore" role="alert">{{ errore() }}</p> }

    <!-- Toggle Attivi / Archivio -->
    <div class="sub-tabs">
      <button [class.sel]="vista()==='attivi'" (click)="vista.set('attivi')">📥 Attivi ({{ attivi().length }})</button>
      <button [class.sel]="vista()==='archivio'" (click)="vista.set('archivio')">🗄️ Archivio ({{ archiviati().length }})</button>
    </div>

    @if (correnti().length === 0) {
      <p>Nessun ordine in questa vista.</p>
    } @else {
      <table class="card">
        <thead>
          <tr>
            <th scope="col">#</th><th scope="col">Data</th><th scope="col">Cliente</th>
            <th scope="col">Totale</th><th scope="col">Pag.</th><th scope="col">Stato</th><th scope="col">Azioni</th>
          </tr>
        </thead>
        <tbody>
          @for (o of correnti(); track o.id) {
            <tr style="border-top:1px solid var(--bordo);">
              <td>{{ o.id }}</td>
              <td>{{ o.dataOrdine | date:'dd/MM HH:mm' }}</td>
              <td>{{ o.nomeCliente }}@if (o.ospite) { <span class="muted"> (ospite)</span> }</td>
              <td class="prezzo">{{ o.totale | currency:'EUR' }}</td>
              <td>{{ o.metodoPagamento === 'CARTA' ? '💳' : '💵' }}</td>
              <td><span class="stato" [attr.data-stato]="o.stato">{{ etichetta(o.stato) }}</span></td>
              <td style="white-space:nowrap;">
                @if (o.stato === 'CREATO') {
                  <button (click)="stato(o,'ACCETTATO')">Accetta</button>
                  <button class="secondario" (click)="stato(o,'RIFIUTATO')">Rifiuta</button>
                } @else if (o.stato === 'ACCETTATO') {
                  <button (click)="stato(o,'IN_CONSEGNA')">Partito</button>
                  <button class="secondario" (click)="stato(o,'RIFIUTATO')">Rifiuta</button>
                } @else if (o.stato === 'IN_CONSEGNA') {
                  <button (click)="stato(o,'CONSEGNATO')">Consegnato</button>
                }
                <button class="secondario" (click)="dettagli(o)">{{ espansoId()===o.id ? 'Chiudi' : 'Dettagli' }}</button>
              </td>
            </tr>
            @if (espansoId() === o.id) {
              <tr>
                <td colspan="7" style="background:#faf7f5;">
                  <p style="margin:.2rem 0;"><strong>Consegna:</strong> {{ o.indirizzoConsegna }}, {{ o.cittaConsegna }}
                    · {{ o.distanzaKm }} km · ~{{ o.tempoStimatoMin }} min</p>
                  <p style="margin:.2rem 0;"><strong>Pagamento:</strong>
                    {{ o.metodoPagamento === 'CARTA' ? 'Carta' : 'Contanti alla consegna' }}
                    @if (o.codiceVoucher) { · Voucher {{ o.codiceVoucher }} (−{{ o.sconto | currency:'EUR' }}) }
                  </p>
                  <ul style="margin:.2rem 0;">
                    @for (v of o.voci; track v.nomePiatto) {
                      <li>{{ v.quantita }}× {{ v.nomePiatto }} ({{ v.prezzoUnitario | currency:'EUR' }})</li>
                    }
                  </ul>
                  <div style="display:flex;gap:.5rem;align-items:flex-end;flex-wrap:wrap;margin-top:.5rem;">
                    <div class="campo" style="margin-bottom:0;"><label [attr.for]="'i'+o.id">Indirizzo</label>
                      <input [id]="'i'+o.id" [(ngModel)]="indirizzo" name="i"></div>
                    <div class="campo" style="margin-bottom:0;"><label [attr.for]="'c'+o.id">Città</label>
                      <input [id]="'c'+o.id" [(ngModel)]="citta" name="c"></div>
                    <button class="secondario" (click)="salvaIndirizzo(o)">📍 Aggiorna indirizzo</button>
                  </div>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    }
  `,
  styles: [`
    .admin-tabs { display:flex; gap:.5rem; margin-bottom:1rem; flex-wrap:wrap; }
    .admin-tabs a {
      padding:.5rem .9rem; border-radius:8px; text-decoration:none;
      background:#fff; border:1px solid var(--bordo); color:var(--testo); font-weight:600;
    }
    .admin-tabs a.active { background:var(--primario, #e64a19); color:#fff; border-color:var(--primario, #e64a19); }
    .sub-tabs { display:flex; gap:.5rem; margin-bottom:1rem; }
    .sub-tabs button { background:#fff; color:var(--testo); border:1px solid var(--bordo); }
    .sub-tabs button.sel { background:var(--primario-chiaro, #fff3e0); border-color:var(--primario, #e64a19); color:var(--primario-scuro, #ac2f00); }
    .stato { padding:.2rem .6rem; border-radius:999px; font-weight:700; font-size:.8rem; background:#eee; }
    .stato[data-stato="CREATO"] { background:#fff8e1; color:#f57f17; }
    .stato[data-stato="ACCETTATO"] { background:#e3f2fd; color:#1565c0; }
    .stato[data-stato="IN_CONSEGNA"] { background:#ede7f6; color:#5e35b1; }
    .stato[data-stato="CONSEGNATO"] { background:#e8f5e9; color:#2e7d32; }
    .stato[data-stato="RIFIUTATO"] { background:#ffebee; color:#c62828; }
  `]
})
export class AdminOrdersComponent implements OnInit {
  ordini = signal<Ordine[]>([]);
  vista = signal<'attivi' | 'archivio'>('attivi');
  espansoId = signal<number | null>(null);
  messaggio = signal('');
  errore = signal('');

  indirizzo = '';
  citta = '';

  private readonly archivioStati = ['CONSEGNATO', 'RIFIUTATO'];
  attivi = computed(() => this.ordini().filter(o => !this.archivioStati.includes(o.stato)));
  archiviati = computed(() => this.ordini().filter(o => this.archivioStati.includes(o.stato)));
  correnti = computed(() => this.vista() === 'attivi' ? this.attivi() : this.archiviati());

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.carica(); }

  carica(): void {
    this.api.ordiniAdmin().subscribe({
      next: o => this.ordini.set(o),
      error: () => this.errore.set('Errore nel caricamento degli ordini')
    });
  }

  etichetta(s: string): string {
    return { CREATO: 'In attesa', ACCETTATO: 'Accettato', RIFIUTATO: 'Rifiutato',
             IN_CONSEGNA: 'Partito', CONSEGNATO: 'Consegnato' }[s] ?? s;
  }

  stato(o: Ordine, nuovo: string): void {
    this.messaggio.set(''); this.errore.set('');
    this.api.cambiaStatoOrdine(o.id, nuovo).subscribe({
      next: () => { this.messaggio.set(`Ordine #${o.id}: ${this.etichetta(nuovo)}.`); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? 'Impossibile aggiornare lo stato')
    });
  }

  dettagli(o: Ordine): void {
    if (this.espansoId() === o.id) { this.espansoId.set(null); return; }
    this.espansoId.set(o.id);
    this.indirizzo = o.indirizzoConsegna;
    this.citta = o.cittaConsegna;
  }

  salvaIndirizzo(o: Ordine): void {
    this.api.cambiaIndirizzoOrdine(o.id, this.indirizzo, this.citta).subscribe({
      next: () => { this.messaggio.set(`Ordine #${o.id}: indirizzo aggiornato.`); this.carica(); },
      error: (e) => this.errore.set(e?.error?.errore ?? "Impossibile aggiornare l'indirizzo")
    });
  }
}
