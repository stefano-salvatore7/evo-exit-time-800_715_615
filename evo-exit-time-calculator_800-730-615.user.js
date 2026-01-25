// ==UserScript==
// @name          EVO - Calcola Orario di Uscita - 3 posizioni
// @namespace     https://unibo.it/
// @version       2.0
// @description   Calcola e mostra l'orario di uscita nel Cartellino. Include selettore fascia oraria e switch 8:00/7:30/6:15. Aggiornato per HRSuite EVO 2026.
// @author        Stefano
// @match         https://personale-unibo.hrgpi.it/*
// @icon          https://www.unibo.it/favicon.ico
// @grant         GM_setValue
// @grant         GM_getValue
// @grant         GM_deleteValue
// ==/UserScript==

(function () {
    'use strict';

    // --- Definizione di tutte le costanti chiave all'inizio dello scope principale ---
    const FASCE_ORARIE = {
        '07:30 - 08:30': '07:30',
        '08:00 - 09:00': '08:00',
        '08:30 - 09:30': '08:30'
    };
    const DEFAULT_FASCIA = '07:30 - 08:30';

    const STORAGE_KEY_FASCIA = 'evoExitTime_selectedFascia_3pos';
    const STORAGE_KEY_CALC_MODE = 'evoExitTime_calcMode_3pos';

    // Colori per i bottoni e le pillole
    const COLOR_PRIMARY_ACTIVE = "#bb2e29";
    const COLOR_INACTIVE_BACKGROUND = "#ffffff";
    const COLOR_INACTIVE_TEXT = "#333333";
    const COLOR_SWITCH_BORDER = "#ffffff";

    // Colori per la compact box
    const COLOR_COMPACT_BOX_BACKGROUND = "#DDD8D8";
    const COLOR_COMPACT_BOX_TEXT = "#333333";
    const COLOR_COMPACT_BOX_VALUE = "#333333";

    // Calcolo Tipi - 8:00, 7:30 e 6:15
    const CALC_MODE_EIGHT_ZERO = {
        key: 'eightZero',
        textShort: '8:00',
        minutes: 480, // 8 ore
        color: COLOR_PRIMARY_ACTIVE,
        logType: "8h 0m"
    };

    const CALC_MODE_SEVEN_THIRTY = {
        key: 'sevenThirty',
        textShort: '7:30',
        minutes: 450, // 7 ore e 30 minuti
        color: COLOR_PRIMARY_ACTIVE,
        logType: "7h 30m"
    };

    const CALC_MODE_SIX_FIFTEEN = {
        key: 'sixFifteen',
        textShort: '6:15',
        minutes: 375, // 6 ore e 15 minuti
        color: COLOR_PRIMARY_ACTIVE,
        logType: "6h 15m"
    };

    const CALC_MODES_SWITCH = {
        [CALC_MODE_EIGHT_ZERO.key]: CALC_MODE_EIGHT_ZERO,
        [CALC_MODE_SEVEN_THIRTY.key]: CALC_MODE_SEVEN_THIRTY,
        [CALC_MODE_SIX_FIFTEEN.key]: CALC_MODE_SIX_FIFTEEN
    };

    const DEFAULT_CALC_MODE_KEY_SWITCH = CALC_MODE_EIGHT_ZERO.key;
    const EXIT_LABEL = "Uscita:";

    /**
     * Inietta il CSS per importare e applicare il font Open Sans e per gli stili dell'UI.
     * MODIFICATO per gestire 3 segmenti invece di 2.
     */
    function injectOpenSansAndUI_CSS() {
        const style = document.createElement('style');
        style.type = 'text/css';
        style.innerHTML = `
            @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;700&display=swap');

            #evoCalculatorContainer3pos *,
            #evoCalculatorContainer3pos {
                font-family: 'Open Sans', sans-serif !important;
            }

            #evoCalculatorContainer3pos {
                border: 1px solid #e0e0e0;
                border-radius: 8px;
                padding: 15px;
                margin-top: 15px;
                margin-bottom: 15px;
                background-color: transparent;
                box-shadow: 0 4px 10px rgba(0,0,0,0.05);
                display: flex;
                align-items: flex-start;
                gap: 15px;
                flex-wrap: wrap;
                width: fit-content;
            }

            .evo-label-3pos {
                font-size: 13px;
                font-weight: 600;
                color: #555;
                margin-bottom: 5px;
                white-space: nowrap;
            }

            .evo-group-wrapper-3pos {
                display: flex;
                flex-direction: column;
                align-items: center;
            }

            .evo-group-wrapper-3pos.linea-oraria {
                max-width: fit-content;
            }

            .evo-controls-inner-3pos {
                display: flex;
                align-items: center;
                gap: 7px;
            }

            #fasciaOrariaSelector3pos {
                padding: 8px;
                border-radius: 5px;
                border: 1px solid #ccc;
                font-size: 14px;
                background-color: white;
                cursor: pointer;
                width: 130px;
                height: 37.7667px;
                box-sizing: border-box;
            }

            .calc-mode-switch-3pos {
                display: flex;
                position: relative;
                border: 1px solid #ccc;
                border-radius: 6px;
                overflow: hidden;
                cursor: pointer;
                font-size: 14px;
                font-weight: bold;
                -webkit-user-select: none;
                -moz-user-select: none;
                -ms-user-select: none;
                user-select: none;
                background-color: ${COLOR_INACTIVE_BACKGROUND};
                box-sizing: border-box;
                padding: 3px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.15);
                width: 216px; /* 3 segmenti (144 * 1.5) */
                height: 37.7667px;
            }

            .calc-mode-slider-3pos {
                position: absolute;
                top: 3px;
                height: calc(100% - 6px);
                width: calc(33.33% - 6px); /* 3 segmenti */
                background-color: ${COLOR_PRIMARY_ACTIVE};
                border-radius: inherit;
                transition: left 0.2s ease;
                z-index: 1;
                box-shadow: 0 1px 2px rgba(0,0,0,0.2);
            }

            /* Posizioni del cursore per 3 stati */
            .calc-mode-slider-3pos.pos-0 {
                left: 3px;
            }
            .calc-mode-slider-3pos.pos-1 {
                left: calc(33.33% + 3px);
            }
            .calc-mode-slider-3pos.pos-2 {
                left: calc(66.66% + 3px);
            }

            .calc-mode-switch-segment-3pos {
                flex: 1;
                padding: 0 5px;
                line-height: calc(37.7667px - 6px);
                text-align: center;
                white-space: nowrap;
                z-index: 2;
                position: relative;
                color: ${COLOR_INACTIVE_TEXT};
                transition: color 0.2s ease;
            }

            .calc-mode-switch-segment-3pos.active-text {
                color: ${COLOR_SWITCH_BORDER};
            }

            .custom-exit-time-pill-3pos {
                background-color: ${COLOR_PRIMARY_ACTIVE};
                color: white;
                padding: 5px 10px;
                border-radius: 4px;
                font-weight: bold;
                font-size: 12px;
                display: inline-block;
                white-space: nowrap;
            }

            #compactExitTimeBox3pos {
                background-color: ${COLOR_COMPACT_BOX_BACKGROUND};
                color: ${COLOR_COMPACT_BOX_TEXT};
                width: 118.7px;
                height: 37.8px;
                box-sizing: border-box;
                padding: 8px 12px;
                border-radius: 5px;
                border: 1px solid #ccc;
                font-size: 14px;
                font-weight: bold;
                white-space: nowrap;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 5px;
            }

            #compactExitTimeBox3pos .value {
                color: ${COLOR_COMPACT_BOX_VALUE};
            }

            #compactExitTimeBox3pos .exit-label {
                font-size: 14px;
                font-weight: bold;
                line-height: 1;
                vertical-align: middle;
                color: ${COLOR_COMPACT_BOX_TEXT};
            }
        `;
        document.head.appendChild(style);
        console.log("Stili CSS iniettati (v2.0 - 3 posizioni).");
    }

    /**
     * Converte una stringa oraria (HH:mm) in minuti totali dalla mezzanotte.
     */
    function timeToMinutes(t) {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    }

    /**
     * Converte un numero totale di minuti dalla mezzanotte in una stringa oraria (HH:mm).
     */
    function minutesToTime(mins) {
        const h = String(Math.floor(mins / 60)).padStart(2, '0');
        const m = String(mins % 60).padStart(2, '0');
        return `${h}:${m}`;
    }

    /**
     * Estrae le timbrature dalla nuova struttura HTML per il giorno corrente
     */
    function estraiTimbratureGiornoCorrente(giornoCorrente) {
        const badgeList = [];
        
        const righeTabella = document.querySelectorAll('table tr');
        let rigaGiornoCorrente = null;
        
        for (const riga of righeTabella) {
            const primaColonna = riga.querySelector('td.table_td_mese');
            if (primaColonna) {
                const testoGiorno = primaColonna.textContent.trim();
                const numeroGiorno = testoGiorno.split(' ')[0];
                
                if (numeroGiorno === giornoCorrente) {
                    rigaGiornoCorrente = riga;
                    console.log(`Trovata riga per il giorno ${giornoCorrente}:`, riga);
                    break;
                }
            }
        }
        
        if (!rigaGiornoCorrente) {
            console.warn(`Nessuna riga trovata per il giorno ${giornoCorrente}`);
            return { badgeList, rigaGiornoCorrente: null };
        }
        
        const clockings = rigaGiornoCorrente.querySelectorAll('.clocking.entry, .clocking.exit');
        
        clockings.forEach(clocking => {
            const isEntry = clocking.classList.contains('entry');
            const tipo = isEntry ? 'E' : 'U';
            
            const orarioSpan = clocking.querySelector('span.fw-bold.text-black');
            
            if (orarioSpan) {
                const orario = orarioSpan.textContent.trim();
                
                if (/^\d{2}:\d{2}$/.test(orario)) {
                    badgeList.push({
                        tipo: tipo,
                        orario: orario,
                        originalElement: clocking
                    });
                    console.log(`Timbratura trovata: ${tipo} ${orario}`);
                }
            }
        });
        
        return { badgeList, rigaGiornoCorrente };
    }

    /**
     * Funzione generica per calcolare l'orario di uscita previsto.
     */
    function calcolaOrarioDiUscita(fasciaSelezionataKey, minutiLavorativiNetti, displayColor, calcoloTipo) {
        const limiteIngressoMinuti = timeToMinutes(FASCE_ORARIE[fasciaSelezionataKey]);
        console.log(`--- Avvio calcolo (${calcoloTipo} - v2.0). Fascia: ${fasciaSelezionataKey}. Limite: ${FASCE_ORARIE[fasciaSelezionataKey]} ---`);

        const oggi = new Date();
        const giornoOggi = String(oggi.getDate());
        console.log(`Giorno corrente: ${giornoOggi}`);

        const { badgeList, rigaGiornoCorrente } = estraiTimbratureGiornoCorrente(giornoOggi);
        
        badgeList.sort((a, b) => timeToMinutes(a.orario) - timeToMinutes(b.orario));
        console.log("Badge rilevati per oggi (ordinati):", badgeList);

        if (badgeList.length === 0) {
            console.warn("⚠️ Nessun badge E/U trovato per oggi.");
            if (compactExitTimeBox) {
                compactExitTimeBox.innerHTML = `<span class="exit-label">${EXIT_LABEL}</span> <span class="value">N/A</span>`;
            }
            return;
        }

        const entrataInizialeObj = badgeList.find(b => b.tipo === "E");
        if (!entrataInizialeObj) {
            console.warn("⚠️ Nessuna timbratura di ENTRATA trovata per oggi.");
            if (compactExitTimeBox) {
                compactExitTimeBox.innerHTML = `<span class="exit-label">${EXIT_LABEL}</span> <span class="value">N/A</span>`;
            }
            return;
        }

        let entrataInizialeEffettiva = entrataInizialeObj.orario;
        let entrataInizialeConsiderataMinuti = timeToMinutes(entrataInizialeEffettiva);

        if (entrataInizialeConsiderataMinuti < limiteIngressoMinuti) {
            console.log(`Entrata (${entrataInizialeEffettiva}) antecedente al limite (${minutesToTime(limiteIngressoMinuti)}). Considerata dalle ${minutesToTime(limiteIngressoMinuti)}.`);
            entrataInizialeConsiderataMinuti = limiteIngressoMinuti;
        } else {
            console.log(`Entrata iniziale: ${entrataInizialeEffettiva}`);
        }

        const entrataInizialeVisualizzata = minutesToTime(entrataInizialeConsiderataMinuti);

        let pausaInizio = null;
        let pausaFine = null;
        let lastUIndex = -1;
        const PAUSA_MINIMA_PREDEFINITA = 10;
        let pausaConsiderata = 0;

        for (let i = badgeList.length - 1; i >= 0; i--) {
            if (badgeList[i].tipo === "U") {
                lastUIndex = i;
                pausaInizio = badgeList[i].orario;
                break;
            }
        }

        if (pausaInizio) {
            for (let i = lastUIndex + 1; i < badgeList.length; i++) {
                if (badgeList[i].tipo === "E") {
                    pausaFine = badgeList[i].orario;
                    break;
                }
            }
        }

        if (pausaInizio && pausaFine) {
            const minutiPausaReale = timeToMinutes(pausaFine) - timeToMinutes(pausaInizio);
            if (minutiPausaReale > 0 && minutiPausaReale < 180) {
                pausaConsiderata = Math.max(PAUSA_MINIMA_PREDEFINITA, minutiPausaReale);
                console.log(`Pausa considerata: ${pausaConsiderata} minuti.`);
            } else {
                pausaConsiderata = PAUSA_MINIMA_PREDEFINITA;
                console.log(`Pausa non valida, usando predefinita: ${pausaConsiderata} minuti.`);
            }
        } else {
            pausaConsiderata = PAUSA_MINIMA_PREDEFINITA;
            console.log(`Nessuna pausa U-E, usando predefinita: ${pausaConsiderata} minuti.`);
        }

        const minutiLavorativiTotali = minutiLavorativiNetti + pausaConsiderata;
        const uscitaPrevistaMinuti = entrataInizialeConsiderataMinuti + minutiLavorativiTotali;
        const uscitaPrevista = minutesToTime(uscitaPrevistaMinuti);

        console.log(`Calcolo: ${entrataInizialeVisualizzata} + ${minutiLavorativiTotali} min = ${uscitaPrevista}`);

        // 1. Aggiorna il badge nella tabella (colonna "Orario")
        if (rigaGiornoCorrente) {
            const celle = rigaGiornoCorrente.querySelectorAll("td");
            if (celle.length >= 5) {
                const cellaOrario = celle[4];
                
                cellaOrario.innerHTML = '';
                
                const displaySpan = document.createElement('span');
                displaySpan.textContent = `➡️ ${uscitaPrevista}`;
                displaySpan.classList.add('custom-exit-time-pill-3pos');
                displaySpan.title = `Tipo: ${calcoloTipo} | Fascia: ${fasciaSelezionataKey} | Entrata: ${entrataInizialeEffettiva} (considerata: ${entrataInizialeVisualizzata}) | ${minutiLavorativiNetti}min + ${pausaConsiderata}min pausa`;
                
                cellaOrario.appendChild(displaySpan);
                console.log(`Badge ${displaySpan.textContent} inserito nella colonna Orario (sostituendo il contenuto precedente).`);
            } else {
                console.warn(`⚠️ Struttura celle non valida per inserire il badge.`);
            }
        }

        // 2. Aggiorna la box compatta
        if (compactExitTimeBox) {
            compactExitTimeBox.innerHTML = `<span class="exit-label">${EXIT_LABEL}</span> <span class="value">${uscitaPrevista}</span>`;
            compactExitTimeBox.title = `Orario calcolato con ${calcoloTipo}. Fascia: ${fasciaSelezionataKey} | Entrata: ${entrataInizialeEffettiva} (considerata: ${entrataInizialeVisualizzata}) | ${minutiLavorativiNetti}min + ${pausaConsiderata}min pausa`;
        }

        console.log(`--- Fine calcolo (${calcoloTipo}) ---`);
    }

    let fasciaSelect = null;
    let eightZeroSegment = null;
    let sevenThirtySegment = null;
    let sixFifteenSegment = null;
    let sliderElement = null;
    let compactExitTimeBox = null;
    let currentActiveModeKeySwitch = null;

    /**
     * Aggiorna lo stato visivo dello switch (8:00 / 7:30 / 6:15) e ricalcola.
     */
    function setActiveSwitchSegment(modeKey) {
        currentActiveModeKeySwitch = modeKey;
        GM_setValue(STORAGE_KEY_CALC_MODE, modeKey);
        console.log(`Modalità salvata: ${modeKey}`);

        if (eightZeroSegment) eightZeroSegment.classList.remove('active-text');
        if (sevenThirtySegment) sevenThirtySegment.classList.remove('active-text');
        if (sixFifteenSegment) sixFifteenSegment.classList.remove('active-text');

        let modeToCalculate = CALC_MODES_SWITCH[modeKey];

        // Gestione 3 posizioni
        if (modeKey === CALC_MODE_EIGHT_ZERO.key) {
            if (sliderElement) {
                sliderElement.classList.remove('pos-1', 'pos-2');
                sliderElement.classList.add('pos-0');
            }
            if (eightZeroSegment) eightZeroSegment.classList.add('active-text');
        } else if (modeKey === CALC_MODE_SEVEN_THIRTY.key) {
            if (sliderElement) {
                sliderElement.classList.remove('pos-0', 'pos-2');
                sliderElement.classList.add('pos-1');
            }
            if (sevenThirtySegment) sevenThirtySegment.classList.add('active-text');
        } else if (modeKey === CALC_MODE_SIX_FIFTEEN.key) {
            if (sliderElement) {
                sliderElement.classList.remove('pos-0', 'pos-1');
                sliderElement.classList.add('pos-2');
            }
            if (sixFifteenSegment) sixFifteenSegment.classList.add('active-text');
        }

        if (fasciaSelect && modeToCalculate) {
            calcolaOrarioDiUscita(fasciaSelect.value, modeToCalculate.minutes, modeToCalculate.color, modeToCalculate.logType);
        }
    }

    const waitForPageElements = setInterval(() => {
        const cartellinoTitle = document.querySelector('div.title-label');
        const isCartellinoPage = cartellinoTitle && cartellinoTitle.textContent.includes('Cartellino');
        const timeTable = document.querySelector('table');
        const updateButton = document.getElementById("firstFocus");

        if (isCartellinoPage && timeTable && updateButton) {
            clearInterval(waitForPageElements);
            injectOpenSansAndUI_CSS();

            let existingButtonsDiv = updateButton.closest('.row.buttons');
            if (!existingButtonsDiv) {
                existingButtonsDiv = updateButton.closest('div.row.mb-2');
            }
            if (!existingButtonsDiv) {
                existingButtonsDiv = updateButton.closest('div.row');
            }

            currentActiveModeKeySwitch = GM_getValue(STORAGE_KEY_CALC_MODE, DEFAULT_CALC_MODE_KEY_SWITCH);

            const evoCalculatorContainer = document.createElement('div');
            evoCalculatorContainer.id = 'evoCalculatorContainer3pos';

            // Gruppo "Linea oraria"
            const lineaOrariaGroupWrapper = document.createElement('div');
            lineaOrariaGroupWrapper.classList.add('evo-group-wrapper-3pos', 'linea-oraria');

            const lineaOrariaLabel = document.createElement('div');
            lineaOrariaLabel.classList.add('evo-label-3pos');
            lineaOrariaLabel.textContent = 'Linea oraria';
            lineaOrariaGroupWrapper.appendChild(lineaOrariaLabel);

            const evoControlsInner = document.createElement('div');
            evoControlsInner.classList.add('evo-controls-inner-3pos');

            // Selettore Fascia
            fasciaSelect = document.createElement('select');
            fasciaSelect.id = 'fasciaOrariaSelector3pos';
            for (const key in FASCE_ORARIE) {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = key;
                fasciaSelect.appendChild(option);
            }
            const savedFascia = GM_getValue(STORAGE_KEY_FASCIA, DEFAULT_FASCIA);
            fasciaSelect.value = savedFascia;
            fasciaSelect.addEventListener('change', (e) => {
                GM_setValue(STORAGE_KEY_FASCIA, e.target.value);
                console.log(`Fascia salvata: ${e.target.value}`);
                let modeToCalculate = CALC_MODES_SWITCH[currentActiveModeKeySwitch];
                calcolaOrarioDiUscita(fasciaSelect.value, modeToCalculate.minutes, modeToCalculate.color, modeToCalculate.logType);
            });
            evoControlsInner.appendChild(fasciaSelect);

            // Toggle Switch (3 segmenti)
            const calcModeSwitch = document.createElement('div');
            calcModeSwitch.classList.add('calc-mode-switch-3pos');
            evoControlsInner.appendChild(calcModeSwitch);

            sliderElement = document.createElement('span');
            sliderElement.classList.add('calc-mode-slider-3pos');
            calcModeSwitch.appendChild(sliderElement);

            eightZeroSegment = document.createElement('span');
            eightZeroSegment.textContent = CALC_MODE_EIGHT_ZERO.textShort;
            eightZeroSegment.classList.add('calc-mode-switch-segment-3pos');
            eightZeroSegment.addEventListener('click', () => setActiveSwitchSegment(CALC_MODE_EIGHT_ZERO.key));
            calcModeSwitch.appendChild(eightZeroSegment);

            sevenThirtySegment = document.createElement('span');
            sevenThirtySegment.textContent = CALC_MODE_SEVEN_THIRTY.textShort;
            sevenThirtySegment.classList.add('calc-mode-switch-segment-3pos');
            sevenThirtySegment.addEventListener('click', () => setActiveSwitchSegment(CALC_MODE_SEVEN_THIRTY.key));
            calcModeSwitch.appendChild(sevenThirtySegment);

            sixFifteenSegment = document.createElement('span');
            sixFifteenSegment.textContent = CALC_MODE_SIX_FIFTEEN.textShort;
            sixFifteenSegment.classList.add('calc-mode-switch-segment-3pos');
            sixFifteenSegment.addEventListener('click', () => setActiveSwitchSegment(CALC_MODE_SIX_FIFTEEN.key));
            calcModeSwitch.appendChild(sixFifteenSegment);

            lineaOrariaGroupWrapper.appendChild(evoControlsInner);
            evoCalculatorContainer.appendChild(lineaOrariaGroupWrapper);

            // Gruppo "Ora del giorno"
            const oraDelGiornoGroupWrapper = document.createElement('div');
            oraDelGiornoGroupWrapper.classList.add('evo-group-wrapper-3pos');

            const oraDelGiornoLabel = document.createElement('div');
            oraDelGiornoLabel.classList.add('evo-label-3pos');
            oraDelGiornoLabel.textContent = 'Ora del giorno';
            oraDelGiornoGroupWrapper.appendChild(oraDelGiornoLabel);

            // Box Compatta Orario
            compactExitTimeBox = document.createElement('div');
            compactExitTimeBox.id = 'compactExitTimeBox3pos';
            compactExitTimeBox.innerHTML = `<span class="exit-label">${EXIT_LABEL}</span> <span class="value">--:--</span>`;
            oraDelGiornoGroupWrapper.appendChild(compactExitTimeBox);

            evoCalculatorContainer.appendChild(oraDelGiornoGroupWrapper);

            // Inserimento
            if (existingButtonsDiv) {
                existingButtonsDiv.appendChild(evoCalculatorContainer);
                console.log("Container 3 posizioni aggiunto al contenitore dei bottoni.");
            } else {
                updateButton.parentNode.insertBefore(evoCalculatorContainer, updateButton.nextSibling);
                console.warn("Container 3 posizioni inserito dopo il bottone 'Aggiorna'.");
            }

            // Calcolo iniziale
            setActiveSwitchSegment(currentActiveModeKeySwitch);
        }
    }, 500);
})();
