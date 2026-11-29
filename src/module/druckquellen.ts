// Alle Druckquellen der Module (berechnete Tabellen im Ausdruck) – Browser und Server lesen dieselbe Liste.
import type { Druckquelle } from '../kern/druck';
import { DRUCKQUELLEN as kasse } from './kasse/beipackzettel';

export const DRUCKQUELLEN: Record<string, Druckquelle> = { ...kasse };
