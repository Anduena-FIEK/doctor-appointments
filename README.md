# Terminet te Mjeku (Doctor Appointments)

Aplikacion web për caktimin e termineve mjekësore online në Kosovë. Pacienti regjistrohet, zgjedh doktorin sipas ditës së punës, cakton një termin (vizitë, kontroll, analizë ose procedurë) dhe mund ta verifikojë integritetin e tij në blockchain.

Prioriteti kryesor i projektit është **siguria e të dhënave**: asnjë e dhënë personale nuk ruhet në blockchain, dhe fjalëkalimet nuk ruhen kurrë si tekst.

> Projekti është prototip për qëllime mësimore. Të gjitha të dhënat (doktorët, përdoruesit) janë fiktive, dhe blockchain-i përdor rrjetin testues Polygon Amoy.

## Teknologjitë

- **Frontend:** React, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express, Mongoose
- **Databaza:** MongoDB Atlas
- **Blockchain:** Solidity (smart contract), ethers.js, Polygon Amoy (testnet)

## Funksionet

- Regjistrim dhe hyrje e sigurt (me pëlqim për përpunimin e të dhënave)
- Lista e doktorëve me filtër sipas ditës së punës
- Caktimi i terminit me llojin, datën dhe orën e lirë (çdo 30 minuta)
- Parandalimi i termineve të dyfishta te i njëjti doktor
- "Terminet e mia": të ardhshme, të kaluara dhe të anuluara
- Anulimi arkivon terminin (nuk fshihet), dhe çdo ndryshim ruan një version të ri
- Verifikimi i terminit në blockchain me një buton, dhe lidhje te transaksioni

## Struktura

```
doctor-appointments/
├── frontend/     React + Vite + Tailwind
├── backend/      Express + MongoDB + ethers.js
├── contracts/    Smart contract (AppointmentRegistry.sol)
└── README.md
```

## Si niset projekti

### Shënim për ata që e nisin projektin vetë

Ky projekt **nuk funksionon pa databazën dhe çelësat e vet**, sepse `backend/.env` nuk ngarkohet në GitHub (për siguri). Për ta nisur duhet:

1. Të krijosh një databazë falas në MongoDB Atlas (cloud.mongodb.com) dhe një përdorues me leje `readWrite`.
2. Te Atlas, te **Network Access**, të lejosh IP-në tënde.
3. Të krijosh `backend/.env` me variablat e treguara më poshtë (`MONGO_URI`, `PORT`, `JWT_SECRET`, dhe opsionalisht variablat për blockchain).
4. Të ekzekutosh `npm install` te `backend` dhe `frontend`.
5. Të nisësh backend-in dhe të presësh që të dalë `MongoDB u lidh`, pastaj frontend-in.

Nëse variablat e blockchain-it mungojnë, projekti punon pa regjistrim në blockchain (terminet marrin statusin `disabled`).

### 1. Kërkesat

- Node.js (versioni LTS)
- Një llogari MongoDB Atlas (plan falas)
- Opsionale për blockchain: një portofol testi dhe POL testi nga një faucet i Polygon Amoy

### 2. Backend

```bash
cd backend
npm install
```

Krijo skedarin `backend/.env` (nuk ngarkohet në GitHub) me këto variabla:

```
MONGO_URI=lidhja_e_mongodb_atlas
PORT=5000
JWT_SECRET=një_varg_i_gjatë_i_rastësishëm
RPC_URL=https://polygon-amoy-bor-rpc.publicnode.com
CONTRACT_ADDRESS=adresa_e_kontratës
PRIVATE_KEY=çelësi_privat_i_portofolit_të_backend-it
```

Nëse `RPC_URL`, `CONTRACT_ADDRESS` ose `PRIVATE_KEY` mungojnë, aplikacioni punon pa blockchain (terminet marrin statusin `disabled`).

Për të krijuar portofolin e backend-it dhe për të shtuar doktorët shembull:

```bash
node create-wallet.js
node seed.js
```

Nise serverin:

```bash
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Hape `http://localhost:5173`.

## Siguria

- **Fjalëkalimet:** ruhen vetëm si hash me bcrypt (12 raunde), kurrë si tekst
- **Sesioni:** JWT me afat 1 orë, i ruajtur në `sessionStorage`
- **Rolet:** roli caktohet nga serveri; përdoruesi nuk mund ta zgjedhë vetë
- **Rate limiting:** kufizon përpjekjet e shumta për hyrje dhe regjistrim
- **Validimi:** kontrollet e llojit (`typeof`) mbrojnë nga NoSQL injection; datat, orët dhe ditët e punës validohen në backend, jo vetëm në frontend
- **Qasja:** çdo përdorues sheh dhe ndryshon vetëm terminet e veta
- **Mesazhet e gabimit:** të njëjta për email ose fjalëkalim të gabuar, që të mos zbulohen email-et e regjistruara
- **Të dhënat personale:** pëlqimi ruhet me datë (`consentAt`)
- **Sekretet:** `.env` është te `.gitignore` dhe nuk ngarkohet kurrë në GitHub
- **Databaza:** përdoruesi i MongoDB ka vetëm leje `readWrite` te databaza e projektit
- **Arkivim:** anulimi vendos `archived: true`, nuk fshin të dhëna

## Blockchain

Smart contract-i `AppointmentRegistry` (te `contracts/`) ruan vetëm hash-e dhe kohën e regjistrimit.

**Çfarë ruhet në blockchain:** një hash keccak256 i ndërtuar nga ID-ja e terminit, doktori, lloji, data, ora, versioni dhe një salt i rastësishëm.

**Çfarë nuk ruhet kurrë në blockchain:** emri, emaili, qyteti ose ndonjë e dhënë personale. Salt-i ruhet vetëm te databaza, kështu që hash-i nuk mund të hamendësohet nga jashtë.

**Si punon:**
1. Kur krijohet ose ndryshohet një termin, backend-i llogarit hash-in dhe e regjistron në kontratë përmes `ethers.js`.
2. Çdo version i ri i terminit ka hash-in e vet; hash-et e vjetra mbeten në blockchain.
3. Butoni "Verifiko" rillogarit hash-in nga të dhënat aktuale dhe e krahason me kontratën. Nëse termini është ndryshuar manualisht në databazë, verifikimi dështon.

**ABI-ja e kontratës:**
- `register(bytes32 hash)`: regjistron hash-in (vetëm pronari, pra backend-i)
- `verify(bytes32 hash)`: kthen `(true, timestamp)` nëse hash-i është regjistruar
- Skedari i plotë i ABI-t: `contracts/AppointmentRegistry.abi.json`

Rrjeti është **Polygon Amoy (testnet)**. Kalimi në mainnet kërkon vetëm ndryshimin e `RPC_URL` dhe `CONTRACT_ADDRESS` te `.env`, dhe POL real për tarifat.

## Kufizimet dhe zhvillimi i mëtejshëm

- **Atlas:** gjatë zhvillimit lejohet qasje nga çdo IP (`0.0.0.0/0`); në prodhim duhet kufizuar me IP specifike ose lidhje private
- **Verifikimi me kod në email** (2FA) dhe njoftime me email ose SMS nuk janë implementuar
- **Paneli i doktorit dhe i adminit** (konfirmim terminesh, pushime, shtim doktorësh) nuk është implementuar, megjithëse modeli `User` ka rolet `patient`, `doctor` dhe `admin`
- **Ndryshimi i orës së terminit:** backend-i ka rrugën `PUT`, por faqja nuk e ka ende
- **Termine të vjetra:** terminet e krijuara para integrimit blockchain nuk kanë hash
- **Blockchain:** përdoret testnet; për prodhim duhet menaxhim i sigurt i çelësit privat (p.sh. KMS ose hardware wallet)


## Autori

Projekt mësimor, 2026. Të gjitha emrat e doktorëve janë fiktivë.