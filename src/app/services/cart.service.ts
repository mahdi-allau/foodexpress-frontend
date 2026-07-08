import { Injectable, signal, computed } from '@angular/core';
import { Piatto } from '../models';

export interface CartItem {
  piattoId: number;
  nome: string;
  prezzo: number;
  quantita: number;
}

const CHIAVE = 'foodexpress_cart';

/**
 * Carrello lato client (localStorage): non richiede login, così si può ordinare
 * anche come ospite. Al checkout le voci vengono inviate al backend.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private items = signal<CartItem[]>(this.carica());

  readonly voci = this.items.asReadonly();
  readonly totale = computed(() => this.items().reduce((s, v) => s + v.prezzo * v.quantita, 0));
  readonly numArticoli = computed(() => this.items().reduce((s, v) => s + v.quantita, 0));

  aggiungi(p: Piatto): void {
    const voci = [...this.items()];
    const esistente = voci.find(v => v.piattoId === p.id);
    if (esistente) {
      esistente.quantita++;
    } else {
      voci.push({ piattoId: p.id, nome: p.nome, prezzo: p.prezzo, quantita: 1 });
    }
    this.salva(voci);
  }

  imposta(piattoId: number, quantita: number): void {
    let voci = this.items().map(v => v.piattoId === piattoId ? { ...v, quantita } : v);
    voci = voci.filter(v => v.quantita > 0);
    this.salva(voci);
  }

  rimuovi(piattoId: number): void {
    this.salva(this.items().filter(v => v.piattoId !== piattoId));
  }

  svuota(): void {
    this.salva([]);
  }

  /** Payload per il checkout. */
  perCheckout(): { piattoId: number; quantita: number }[] {
    return this.items().map(v => ({ piattoId: v.piattoId, quantita: v.quantita }));
  }

  private salva(voci: CartItem[]): void {
    localStorage.setItem(CHIAVE, JSON.stringify(voci));
    this.items.set(voci);
  }

  private carica(): CartItem[] {
    const raw = localStorage.getItem(CHIAVE);
    return raw ? JSON.parse(raw) as CartItem[] : [];
  }
}
