// Alle Module des Programms. Ein neues Modul wird hier eingetragen – sonst nirgends.
import { Modulregister } from '../kern/modul';
import { adressen } from './adressen/beipackzettel';
import { beitraege } from './beitraege/beipackzettel';
import { dateien } from './dateien/beipackzettel';
import { kasse } from './kasse/beipackzettel';
import { mitglieder } from './mitglieder/beipackzettel';
import { projekte } from './projekte/beipackzettel';
import { verwaltung } from './verwaltung/beipackzettel';
import { wettkaempfe } from './wettkaempfe/beipackzettel';

export const register = new Modulregister([mitglieder, beitraege, kasse, wettkaempfe, adressen, projekte, dateien, verwaltung]);
