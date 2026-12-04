/**
 * Entry opzionale per i fogli collegati a viste dati. TableSheet, data manager
 * e pannello appartengono al core; l’import verifica il peer condiviso senza
 * creare tab, registrare funzionalità o modificare dati.
 * Il caricamento ripetuto è sicuro.
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
