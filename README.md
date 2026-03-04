# ProjectScout - Estensione Chrome

Estensione Chrome per esplorare repository GitHub con AI.

## Installazione

### 1. Scarica i File
Hai già tutti i file necessari in questa cartella.

### 2. Crea le Icone
Per far funzionare l'estensione, devi aggiungere le icone nella cartella `icons/`:

**Opzione A - Usa un generatore online:**
1. Vai su https://favicon.io/emoji-favicons/
2. Cerca "magnifying glass" (🔍) o "detective" (🕵️)
3. Scarica il pacchetto
4. Rinomina le icone come:
   - `icon16.png` (16x16 pixel)
   - `icon48.png` (48x48 pixel)
   - `icon128.png` (128x128 pixel)
5. Metti tutti e tre i file nella cartella `icons/`

**Opzione B - Usa icone temporanee:**
Puoi usare qualsiasi immagine PNG e ridimensionarla in 3 versioni (16x16, 48x48, 128x128).

### 3. Carica l'Estensione in Chrome

1. Apri Chrome
2. Vai su `chrome://extensions/`
3. Abilita **"Modalità sviluppatore"** (toggle in alto a destra)
4. Clicca **"Carica estensione non pacchettizzata"**
5. Seleziona questa cartella (`projectscout-extension`)
6. L'estensione appare nella lista!

### 4. Configura l'URL del Webhook

**IMPORTANTE:** Prima di usare l'estensione, verifica l'URL del webhook n8n.

Apri il file `popup.js` e cerca questa riga (riga 2):

```javascript
const N8N_WEBHOOK = 'http://localhost:5678/webhook/projectscout';
```

Se il tuo n8n è su un altro URL/porta, modificalo.

### 5. Testa l'Estensione

1. Vai su `https://github.com/apache/logging-log4j2`
2. Clicca sull'icona ProjectScout (in alto a destra, vicino alle altre estensioni)
3. Dovrebbe aprirsi il popup con "Repository: apache/logging-log4j2"
4. Prova una domanda: **"Cerca issue su memory leak"**
5. L'estensione chiama n8n e mostra la risposta!

## Troubleshooting

### L'estensione non si carica
- Verifica che tutti i file siano presenti
- Verifica che le icone siano nella cartella `icons/`
- Controlla la console Chrome (`chrome://extensions/` → Dettagli → Ispeziona le visualizzazioni)

### "Errore di connessione"
- Verifica che n8n sia in esecuzione
- Verifica l'URL del webhook in `popup.js`
- Controlla che il workflow n8n sia attivo

### Non rileva la repository
- L'estensione funziona solo su pagine `github.com`
- Ricarica la pagina GitHub
- Verifica i permessi dell'estensione in Chrome

## Funzionalità

- ✅ Rilevamento automatico della repository GitHub
- ✅ Chat con memoria conversazionale
- ✅ Esempi di domande predefiniti
- ✅ Esportazione della cronologia chat
- ✅ Formattazione automatica di link e issue numbers
- ✅ Design moderno e professionale

## Per il Workshop

Prepara alcuni esempi di domande da mostrare:
1. "Cerca issue su memory leak"
2. "Dammi i dettagli della prima issue"
3. "Dove viene usato AsyncLogger nel codice?"
4. "Qual è la storia della feature async logging?"

Buona presentazione! 🚀
