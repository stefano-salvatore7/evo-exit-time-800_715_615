# EVO Exit Time Calculator per linea oraria 8:00 - 7:30 - 6:15

Questo script Tampermonkey/Greasemonkey è progettato per il sistema di gestione delle presenze EVO (usato su `https://personale-unibo.hrgpi.it/`). Calcola automaticamente l'orario di uscita previsto per la giornata corrente, tenendo conto delle timbrature, dell'eventuale pausa e della propria linea oraria.

**(Versione Script: 2.0)**

## Caratteristiche

* **Calcolo Flessibile dell'Orario di Uscita tramite Switch a 3 Posizioni:**
    * **Per 8 ore (8:00):** Determina l'orario di uscita necessario per completare le 8 ore di lavoro **nette**, a cui viene aggiunta la pausa pranzo.
    * **Per 7 ore e 30 minuti (7:30):** Determina l'orario di uscita necessario per completare le 7 ore e 30 minuti di lavoro **nette**, a cui viene aggiunta la pausa pranzo.
    * **Per 6 ore e 15 minuti (6:15):** Determina l'orario di uscita necessario per completare le 6 ore e 15 minuti di lavoro **nette**, a cui viene aggiunta la pausa pranzo.
    * La modalità di calcolo (8:00, 7:30 o 6:15) può essere selezionata tramite uno **switch toggle a 3 segmenti** e la tua scelta viene **salvata automaticamente** e ricaricata alla visita successiva della pagina.
* **Gestione Fascia Oraria di Ingresso:**
    * Include un **selettore a discesa** che permette di scegliere la fascia oraria desiderata per l'ingresso (`07:30 - 08:30`, `08:00 - 09:00`, `08:30 - 09:30`).
    * L'orario di ingresso considerato per tutti i calcoli sarà il **maggiore** tra la prima timbratura di ingresso effettiva e il limite inferiore della fascia oraria selezionata.
    * La preferenza della fascia oraria viene **salvata automaticamente** e ricaricata alla visita successiva della pagina.
* **Compatibilità con il Nuovo HRSuite EVO (Gennaio 2026):**
    * Lo script è stato completamente adattato alla nuova struttura HTML introdotta con l'aggiornamento del 24/01/2026.
    * Supporta la nuova interfaccia con elementi `div.clocking.entry` e `div.clocking.exit` con icone Material Symbols.
    * Rilevamento intelligente delle timbrature basato sulla riga del giorno corrente, evitando conflitti con giorni precedenti.
* **Gestione Timbrature Flessibile:** Identifica automaticamente le timbrature di entrata e uscita dalla nuova struttura HTML della piattaforma.
* **Gestione Pausa Pranzo:** Calcola e include nel totale lavorato la durata della pausa pranzo (ultima "U" seguita dalla prima "E"). Aggiunge una pausa predefinita di **10 minuti** se non rilevata o troppo breve (utilizza il valore maggiore tra la pausa effettiva e i 10 minuti).
* **Visualizzazione Orario di Uscita Doppia:** 
    * L'orario di uscita calcolato viene visualizzato in una **box dedicata e compatta** (`"Uscita: HH:mm"`) con uno sfondo grigio chiaro e un bordo sottile, posizionata nel blocco UI in alto.
    * L'orario viene anche inserito come **badge rosso con icona ➡️** nella colonna "Orario" della tabella, sostituendo il contenuto esistente (es. "8086").
* **Posizionamento Intuitivo:** Il selettore della fascia oraria, lo switch a 3 posizioni per la modalità di calcolo e la box dell'orario di uscita sono posizionati strategicamente in un **unico blocco UI compatto**, vicino ai controlli principali della pagina (come il bottone "Aggiorna").
* **Apparizione Condizionale:** Gli elementi UI dello script appaiono **esclusivamente sulla pagina "Cartellino"** del portale, evitando la loro visualizzazione su altre sezioni non pertinenti.
* **Compatibilità con Altri Script:** Utilizza ID e classi CSS univoche (suffisso `3pos`) per coesistere senza conflitti con altri script EVO.

## Installazione e Configurazione

Per l'installazione e configurazione dettagliata, fare riferimento al **README generale** dello script principale:

* **[README generale - EVO Exit Time Calculator](https://github.com/stefano-salvatore7/evo-exit-time-calc/blob/main/README.md)**

Il README generale contiene tutte le istruzioni per:
- Installare l'estensione Tampermonkey
- Configurare il browser (Chrome, Edge, Firefox)
- Installare lo script e abilitare gli aggiornamenti automatici
- Utilizzare lo script

## Novità Versione 2.0

La versione 2.0 introduce importanti aggiornamenti per la compatibilità con il nuovo HRSuite EVO:

* ✅ **Compatibilità totale** con l'aggiornamento del 24/01/2026
* ✅ **Rilevamento accurato** delle timbrature solo del giorno corrente
* ✅ **Badge con icona ➡️** nella colonna "Orario" della tabella
* ✅ **Switch a 3 posizioni** completamente funzionante (8:00, 7:30, 6:15)
* ✅ **Algoritmo di posizionamento** migliorato con fallback multipli
* ✅ **ID e classi CSS univoche** per evitare conflitti con altri script
* ✅ **Codice completamente refactorizzato** per maggiore manutenibilità

## Differenze con Altri Script

Questo script è complementare agli altri script EVO:
- **3 modalità di calcolo**: 8:00, 7:30 e 6:15 (vs 7:12/6:01 o 9:00/6:00)
- **Switch a 3 segmenti**: Layout più largo per ospitare le 3 opzioni
- **Storage separato**: Utilizza chiavi di storage con suffisso `3pos` per non interferire
- **Possono coesistere**: Tutti gli script possono essere installati contemporaneamente

## Contributi

Se desideri contribuire a migliorare questo script, sentiti libero di aprire una "Issue" o proporre una "Pull Request" sul repository GitHub.

---
