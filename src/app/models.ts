// Modelli TypeScript allineati ai DTO del backend FoodExpress.

export type StatoOrdine = 'CREATO' | 'ACCETTATO' | 'RIFIUTATO' | 'IN_CONSEGNA' | 'CONSEGNATO';
export type MetodoPagamento = 'CARTA' | 'CONTANTI';

export interface VoucherResult {
  codice: string;
  descrizione: string;
  sconto: number;
}

export interface AuthResponse {
  token: string;
  utenteId: number;
  nome: string;
  email: string;
  ruolo: string;
  puntiFedelta: number;
  livello: number;
}

export interface Categoria {
  id: number;
  nome: string;
  descrizione: string;
  icona: string;
}

export interface Piatto {
  id: number;
  nome: string;
  descrizione: string;
  prezzo: number;
  categoriaId: number;
  categoriaNome: string;
  categoriaIcona: string;
  immagineUrl: string | null;
  disponibile: boolean;
}

export interface VoceCarrello {
  id: number;
  piattoId: number;
  nomePiatto: string;
  prezzo: number;
  quantita: number;
  subtotale: number;
}

export interface Carrello {
  voci: VoceCarrello[];
  totale: number;
}

export interface StimaConsegna {
  distanzaKm: number;
  tempoStimatoMin: number;
  costoConsegna: number;
  indirizzoTrovato: boolean;
}

export interface VoceOrdine {
  nomePiatto: string;
  prezzoUnitario: number;
  quantita: number;
}

export interface Ordine {
  id: number;
  nomeCliente: string;
  ospite: boolean;
  dataOrdine: string;
  stato: StatoOrdine;
  indirizzoConsegna: string;
  cittaConsegna: string;
  distanzaKm: number;
  tempoStimatoMin: number;
  subtotale: number;
  costoConsegna: number;
  sconto: number;
  totale: number;
  metodoPagamento: MetodoPagamento | null;
  codiceVoucher: string | null;
  puntiGuadagnati: number;
  voci: VoceOrdine[];
}

export interface CheckoutResponse {
  ordine: Ordine;
  ospite: boolean;
  puntiFedelta: number;
  livello: number;
  nuoviBadge: string[];
}

export interface ClassificaRiga {
  posizione: number;
  utenteId: number;
  nome: string;
  puntiFedelta: number;
  livello: number;
}

export interface Badge {
  id: number;
  nome: string;
  descrizione: string;
  sogliaPunti: number;
  icona: string;
  sbloccato: boolean;
  dataSblocco: string | null;
}

export interface Impostazioni {
  id: number;
  nomeSito: string;
  logoUrl: string | null;
  indirizzo: string | null;
  telefono: string | null;
  messaggioHome: string | null;
}

export interface UtenteAdmin {
  id: number;
  nome: string;
  email: string;
  ruolo: string;
  puntiFedelta: number;
  livello: number;
  bloccato: boolean;
  numeroOrdini: number;
}

export interface Profilo {
  id: number;
  nome: string;
  email: string;
  ruolo: string;
  puntiFedelta: number;
  livello: number;
  puntiProssimoLivello: number;
}
