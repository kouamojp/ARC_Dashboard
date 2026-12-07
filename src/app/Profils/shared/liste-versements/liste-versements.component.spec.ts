import { TestBed } from '@angular/core/testing';

import { Debiteur, Recu } from '../../../core/models';
import { ProfilsSharedModule } from '../profils-shared.module';
import { ListeVersementsComponent } from './liste-versements.component';

const recu = (id: string, debiteur_id: string, date: string, montant: number): Recu => ({
  id, bordereau: 'BRD-' + id, montant, devise: 'FCFA', mode: 'Chèque', date,
  dette_id: null, debiteur_id, partenaire_id: null, paiement_id: null,
  commentaire: null, cree_le: null
});

const debiteur = (id: string, societe_debitrice: string) => ({ id, societe_debitrice }) as Debiteur;

describe('ListeVersementsComponent', () => {
  function creer() {
    TestBed.configureTestingModule({ imports: [ProfilsSharedModule] });
    const fixture = TestBed.createComponent(ListeVersementsComponent);
    fixture.componentRef.setInput('recus', [
      recu('1', 'd1', '2026-07-27', 120000),
      recu('2', 'd2', '2026-03-02', 80000),
      recu('3', 'd1', '2025-11-15', 50000)
    ]);
    fixture.componentRef.setInput('debiteurs', [debiteur('d1', 'Sotracam'), debiteur('d2', 'Agro Sahel')]);
    return fixture.componentInstance;
  }

  it('totalise tous les versements sans filtre', () => {
    const c = creer();
    expect(c.recusAffiches().length).toBe(3);
    expect(c.totalAffiche()).toBe(250000);
    expect(c.dernierVersement()).toBe('2026-07-27');
  });

  it('filtre par débiteur et par année, et le total suit', () => {
    const c = creer();
    c.debiteur.set('d1');
    expect(c.totalAffiche()).toBe(170000);
    c.annee.set('2025');
    expect(c.recusAffiches().map(r => r.id)).toEqual(['3']);
  });

  it('cherche aussi dans le nom du débiteur', () => {
    const c = creer();
    c.recherche.set('agro');
    expect(c.recusAffiches().map(r => r.id)).toEqual(['2']);
    c.reinitialiser();
    expect(c.filtresActifs()).toBeFalse();
  });

  it('liste les débiteurs ayant versé, par ordre alphabétique', () => {
    expect(creer().debiteursAvecVersements().map(d => d.societe_debitrice)).toEqual(['Agro Sahel', 'Sotracam']);
  });
});
