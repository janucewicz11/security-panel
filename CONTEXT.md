# CONTEXT — Praca inżynierska

> Plik kontekstowy dla agentów i dalszej pracy nad projektem.
> Źródło: notatki, propozycja tematu i finalny zakres prac autora.
> Status: materiał wejściowy — jeszcze bez implementacji.

---

## 1. Temat

**Tytuł (rekomendowany / do wysłania promotorowi):**  
Projekt i implementacja systemu do automatycznego wykrywania podatności bezpieczeństwa aplikacji internetowych

**Wariant dłuższy (z notatek):**  
Projekt i implementacja modułowego systemu do automatycznego wykrywania podatności bezpieczeństwa aplikacji internetowych

**Krótka nazwa robocza:** Automatyczny skaner podatności aplikacji internetowych (DAST)

**Podejście:** Dynamic Application Security Testing (DAST) — analiza działającej aplikacji, nie analiza kodu źródłowego (SAST).

**Słowa kluczowe:**  
Cyberbezpieczeństwo, bezpieczeństwo aplikacji internetowych, analiza podatności, OWASP Top 10, DAST, SQL Injection, Cross-Site Scripting (XSS), automatyzacja testów bezpieczeństwa, skanowanie podatności.

---

## 2. Cel projektu

Zaprojektować i zaimplementować **autorski** system do automatycznego wykrywania podatności aplikacji webowych.

Użytkownik podaje adres aplikacji testowej → system:

1. rozpoznaje strukturę aplikacji (crawler),
2. uruchamia modułowe testy bezpieczeństwa,
3. analizuje odpowiedzi i ogranicza fałszywe alarmy,
4. klasyfikuje ryzyko,
5. generuje raporty (UI + eksport).

Projekt ma być inspirowany OWASP ZAP / Burp Suite / Nuclei / Invicti / Beagle Security, ale z **własnym silnikiem skanującym** i własną logiką detekcji — nie „sklejką gotowych bibliotek”.

**Zakres testów opierać na:** OWASP Web Security Testing Guide + wybrane kategorie OWASP Top 10.

**Zakres celów:** skaner przyjmuje adres badanej aplikacji lokalnie albo pod publiczną domeną DNS.

---

## 3. Finalny zakres prac (13 punktów)

1. **Przegląd istniejących rozwiązań** — OWASP ZAP, Burp Suite, Nuclei, Invicti (+ ewent. Beagle Security); porównanie funkcji i możliwości.
2. **Analiza wymagań funkcjonalnych i niefunkcjonalnych** — funkcje, zakres podatności, wybrane OWASP Top 10.
3. **Architektura systemu** — frontend, backend, silnik skanujący, baza, kolejka zadań.
4. **Struktura danych i komunikacja** — model danych, wyniki, API, komunikacja między komponentami.
5. **Crawler** — podstrony, endpointy, formularze, parametry, elementy interaktywne.
6. **Silnik skanujący + detektory:**
   - SQL Injection
   - Cross-Site Scripting (XSS)
   - błędna konfiguracja nagłówków HTTP
   - nieprawidłowa konfiguracja CORS
   - IDOR / Broken Access Control
7. **Analiza i weryfikacja wyników** — dowody, redukcja false positives, poziom ryzyka.
8. **Backend** — użytkownicy, konfiguracja skanów, zadania, wyniki, DB.
9. **Frontend** — panel zarządzania skanami, monitoring, przegląd podatności.
10. **Raporty** — ryzyko, dowody, rekomendacje; eksport PDF/JSON.
11. **Środowisko testowe** — OWASP Juice Shop / DVWA / WebGoat (lub podobne).
12. **Ocena skuteczności** — porównanie z wybranymi narzędziami; precision, recall, F1, FPR, czas skanu.
13. **Dokumentacja** — techniczna i użytkowa.

---

## 4. Opis działania (pipeline skanera)

```
Podanie URL → Reconnaissance (crawler) → Testowanie (moduły) → Analiza wyników → Raport
```

### Etap 1 — Reconnaissance
- Odwiedzanie stron, ekstrakcja linków, formularzy, parametrów URL, endpointów API.
- Zbieranie: nagłówki HTTP, pliki JS, mechanizmy auth (w miarę możliwości).
- Narzędzie: **Playwright** (+ Axios do HTTP).
- Przykładowy wynik pośredni: `{ target, pages, forms, apiEndpoints, parameters }`.

### Etap 2 — Testowanie podatności
Każdy detektor = osobny moduł. Silnik przekazuje odkryte zasoby do wybranych modułów.

### Etap 3 — Analiza wyników
Ocena dowodów, severity/risk, filtrowanie false positives.

### Etap 4 — Raport
Lista podatności, dowody, rekomendacje, priorytety napraw; UI + eksport.

---

## 5. Moduły wykrywania (MVP i priorytety)

Zasada autora: **lepiej 5–6 dobrze zrobionych modułów niż 20 powierzchownych.**

| # | Moduł | Ryzyko typowe | Notatki implementacyjne |
|---|--------|---------------|-------------------------|
| 1 | HTTP Security Headers | niskie–średnie | CSP, X-Content-Type-Options, HSTS, Referrer-Policy, Permissions-Policy; porównanie z checklistą |
| 2 | CORS Misconfiguration | średnie–wysokie | zbyt szerokie origin, niebezpieczne kombinacje z credentials |
| 3 | XSS | wysokie | reflected/stored w zakresie MVP; weryfikacja w izolowanej przeglądarce (wykonanie vs samo odbicie tekstu) |
| 4 | SQL Injection | wysokie | kontrolowane payloady na env testowym; analiza odpowiedzi; odróżnianie FP od realnej podatności |
| 5 | IDOR / Broken Access Control | wysokie | dwa konta testowe A/B; porównanie dostępu do zasobów po zmianie ID |
| 6 | Authentication Security Testing | — | sugerowane w rozbudowie / jako 6. moduł; nie zawsze w minimalnym MVP |

**Dodatkowo z wcześniejszych notatek (często pokrywa się z headers/crawler):**  
analiza HTTPS/TLS, polityka CSP, ekspozycja wrażliwych zasobów.

**Późniejsza rozbudowa (poza pierwszym MVP, jeśli czas pozwoli):**  
automatyczne API discovery, lepsza obsługa auth, analiza JS/DOM, harmonogram skanów, diff między skanami, scoring CVSS gdzie ma sens.

---

## 6. Wkład inżynierski (co ma być „własne”)

Nie wystarczy złożyć bibliotek. Własny wkład:

- **Modułowy silnik skanujący** (`scanner.engine`) orchestrujący crawler → detectors → risk → reports.
- Własne detektory z logiką weryfikacji i zbierania evidence.
- Algorytm / mechanizm oceny ryzyka i ograniczania false positives.
- Bezpieczne ograniczenia skanera (rate limits, izolacja przeglądarki); cele mogą być lokalne albo pod publicznym DNS.
- Panel + raporty + eksperymenty z metrykami.

### Proponowana struktura silnika (robocza)

```
scanner/
├── core/
│   ├── scanner.engine.ts
│   ├── scan.manager.ts
│   ├── request.manager.ts
│   └── result.analyzer.ts
├── crawler/
│   ├── crawler.service.ts
│   ├── link.extractor.ts
│   └── form.detector.ts
├── detectors/
│   ├── xss.detector.ts
│   ├── sql-injection.detector.ts
│   ├── cors.detector.ts
│   ├── headers.detector.ts
│   └── idor.detector.ts
├── risk/
│   ├── risk.scorer.ts
│   └── severity.classifier.ts
└── reports/
    ├── report.generator.ts
    └── evidence.collector.ts
```

`scanner.engine.ts` zarządza procesem: URL → crawler → lista zasobów → detektory → evidence → risk → zapis do DB.

---

## 7. Architektura aplikacji (produkt)

### Decyzje produktowe

- **Frontend:** React (Vite) + TypeScript — bez Next.js.
- **SaaS / multi-tenant:** poza zakresem.
- **Package manager:** **Yarn workspaces** (Yarn już zainstalowany; nie używamy pnpm/npm jako primary).
- **Forma repo:** monorepo Yarn.
- **Init stack (2026-12-13):** `apps/api` (Nest), `apps/web` (React+Vite), `packages/engine` + `packages/shared` (TS stubs), Compose: Postgres `localhost:5433`, Redis `localhost:6380`, Adminer `localhost:8080`.
- **Panel auth (konta użytkowników):** **NIE w MVP.** Aplikacja jest lokalnym narzędziem lab/thesis — bez rejestracji, ról, per-user danych.
- **Historia:** **TAK, ale wąsko** — historia skanów per target + **porównanie dwóch skanów** (diff), żeby śledzić czy liczba/seriousness problemów spadła między wersjami aplikacji. Bez „analityki SaaS”, heatmap, billing insights itd.
- **Raporty:** generowane **z konkretnego skanu** (JSON/PDF on-demand), nie osobny produkt „archiwum raportów”.

### Stack (ustalony)

| Warstwa | Technologie |
|---------|-------------|
| Frontend | React + Vite + TypeScript + Tailwind CSS (+ lekki chart tylko jeśli diff/historia tego wymaga) |
| Backend API | NestJS + Node.js + TypeScript |
| Worker | ten sam `apps/api`, osobny entrypoint (`worker.ts`) |
| Silnik | `packages/engine` — Playwright + Axios + własne detektory |
| Dane | PostgreSQL |
| Kolejka | Redis + BullMQ |
| Infra | Docker + Docker Compose |
| Extra | Zod, Jest/Vitest, OpenAPI, PDFKit |
| Workspaces | Yarn |

---

### 7.1 Co aplikacja ma robić (produkt — MVP)

Jedno zdanie: **wskazujesz cel → odpalasz skan → przeglądasz findings → eksportujesz raport → porównujesz z poprzednim skanem tego samego celu.**

#### W zakresie MVP

| Feature | Opis | Po co |
|---------|------|-------|
| Targets | Lista celów (URL lokalny albo publiczny DNS, nazwa, notatka, opcjonalne dane logowania do *celu*) | kontekst skanu |
| Nowy skan | Wybór targetu, detektorów, limitu głębokości/intensywności | uruchomienie DAST |
| Status skanu | `queued → running → completed \| failed` + postęp (faza: crawl / detect) | monitoring bez odświeżania w ciemno |
| Wyniki skanu | Lista findings: detector, severity, endpoint, status | główny ekran wartości |
| Szczegół finding | Opis, evidence (request/response), rekomendacja | dowód do pracy + naprawa |
| Historia skanów | Lista skanów danego targetu (data, summary counts) | baza pod porównania |
| Porównanie skanów (diff) | Scan A vs Scan B na tym samym targetcie: new / resolved / unchanged / changed severity | **jedyna sensowna „analityka”** — śledzenie poprawy między wersjami |
| Eksport raportu | JSON zawsze; PDF nice-to-have w MVP+ | dokumentacja / załącznik do pracy |
| Lab target | Juice Shop (i ewent. inne) w Compose | walidacja silnika |

#### Poza zakresem MVP (nie budujemy)

- konta użytkowników, rejestracja, OAuth, RBAC, „moi skany vs skany innych”,
- zbieranie credentials *użytkownika panelu* / profili osobowych,
- bogaty dashboard KPI / ECharts „dla SaaS”,
- harmonogram cyklicznych skanów, alerty mail/Slack,
- billing, organizacje, multi-tenant,
- osobna encja „Report archive” niezależna od skanu,
- Authentication Security Testing jako osobny duży moduł (chyba że wejdzie później jako detektor).

#### Ważne rozróżnienie: dwa rodzaje „logowania”

| Rodzaj | Potrzebne? | Wyjaśnienie |
|--------|------------|-------------|
| Login do **panelu** skanera | **Nie (MVP)** | Brak userów — lokalny lab |
| Credentials do **skanowanej aplikacji** | **Tak, opcjonalnie per Target** | Potrzebne do crawl’a za logowaniem i do IDOR (konta A/B). To nie jest auth produktu — to konfiguracja testowa celu |

Dane A/B do IDOR trzymamy przy `Target` (lub przy konfiguracji skanu), szyfrowane at-rest jeśli trafią do DB (env secret / crypto). Nie budujemy z tego „systemu kont”.

---

### 7.2 Backend — capabilities (co API pozwala zrobić)

Moduły Nest (bez `auth/users`):

| Moduł | Endpointy (szkic) | Odpowiedzialność |
|-------|-------------------|------------------|
| **Targets** | `POST/GET/PUT/DELETE /targets` | CRUD celów (lokalnych albo publicznych). Tworzenie tylko z URL; nazwa z DNS. Soft delete, twarde usunięcie osobno. Credentials A/B później |
| **Scans** | `POST /scans`, `GET /scans`, `GET /scans/:id`, `GET /targets/:id/scans` | utworzenie skanu + enqueue; status; lista |
| **Findings** | `GET /scans/:id/findings`, `GET /findings/:id` | wyniki i szczegóły + evidence |
| **Compare** | `GET /targets/:id/compare?baseScanId=&againstScanId=` | diff findings między dwoma skanami |
| **Reports** | `GET /scans/:id/report?format=json\|pdf` | eksport z danych skanu (generowany, nie osobny workflow) |
| **Health** | `GET /health` | api/db/redis |

**Flow skanu**

1. `POST /scans` → walidacja targetu (poprawny publiczny albo lokalny URL, anti-SSRF) → rekord `Scan` (`queued`) → job BullMQ.
2. Worker bierze job → ustawia `running` → woła `packages/engine`.
3. Engine: crawl → detektory → findings + evidence → scoring.
4. Worker zapisuje wyniki → `completed` / `failed`.
5. UI czyta status i findings; użytkownik może wyeksportować raport albo porównać z wcześniejszym skanem.

**Zasady**

1. Skan **nigdy** synchronicznie w handlere HTTP.
2. Engine = czysta biblioteka TS (bez Nest/DB).
3. Diff porównuje findings po stabilnym kluczu (np. `detector + method + endpoint + param/fingerprint`), nie po ulotnym UUID.

---

### 7.3 Podział odpowiedzialności (runtime)

```
[ React Web ]  --REST-->  [ Nest API ]  --job-->  [ Redis/BullMQ ]  --consume-->  [ Worker ]
                               |                                                      |
                               v                                                      v
                          [ PostgreSQL ]  <------------- findings / status -------- [ Engine ]
                                                                                      |
                                                                                      v
                                                                             [ Target testowy ]
                                                                        (np. OWASP Juice Shop)
```

| Komponent | Robi | Nie robi |
|-----------|------|----------|
| `apps/web` | targets, start skanu, wyniki, diff, eksport | detekcji, Playwright |
| `apps/api` | CRUD, kolejka, odczyt, compare, report generate | ciężkiego skanowania w requestcie |
| Worker | job → engine → zapis | UI |
| `packages/engine` | crawl, detect, evidence, risk | Nest / React / schema DB |
| Postgres | targets, scans, findings, evidence | kolejki |
| Redis | BullMQ | źródło prawdy wyników |

---

### 7.4 Struktura monorepo (docelowa)

```
security-check/
├── CONTEXT.md
├── package.json                 # Yarn workspaces root
├── yarn.lock
├── docker-compose.yml
├── infra/
│   ├── docker/
│   │   ├── api.Dockerfile       # wspólny image api/worker, różny CMD
│   │   └── web.Dockerfile
│   └── compose/
├── apps/
│   ├── web/                     # React + Vite
│   │   └── src/features/        # targets, scans, findings, compare, reports
│   └── api/                     # NestJS
│       └── src/
│           ├── main.ts
│           ├── worker.ts
│           ├── modules/         # targets, scans, findings, compare, reports
│           ├── queue/
│           └── database/
└── packages/
    ├── engine/
    └── shared/                  # typy: ScanStatus, Severity, CompareResult…
```

---

### 7.5 Frontend — ekrany MVP

1. **Targets** — lista celów + dodawanie (URL lokalny albo publiczny DNS).
2. **Nowy skan** — target, moduły, intensywność → start.
3. **Szczegóły skanu** — status, summary counts, tabela findings.
4. **Finding** — evidence + rekomendacja.
5. **Historia targetu** — lista skanów.
6. **Compare** — wybór dwóch skanów → new / resolved / unchanged.
7. **Eksport** — JSON/PDF z poziomu skanu.

Bez osobnego „marketing dashboardu”. Ewentualne liczby (ile high/medium) żyją na ekranie skanu i w diffie.

---

### 7.6 Infrastruktura

| Serwis | Rola |
|--------|------|
| `web` | React |
| `api` | Nest HTTP |
| `worker` | BullMQ + Playwright |
| `postgres` | dane |
| `redis` | kolejka |
| `juice-shop` (profil lab) | celowo podatny target testowy |

Env: `DATABASE_URL`, `REDIS_URL` (bez sekretów JWT panelu — nie ma user auth).  
Worker: max 1–2 równoległe skany na start.

---

### 7.7 Model danych (MVP)

- **Target** — baseUrl, name, notes, `deletedAt` (soft delete), optional `authConfig` (konta testowe A/B do skanowanej app)
- **Scan** — targetId, status, config (detectors, intensity), timestamps, summary counts
- **Finding** — scanId, detector, title, severity, endpoint, method, fingerprint, status
- **Evidence** — findingId, request/response snippets, meta
- ~~User~~ — **brak w MVP**
- ~~Report entity~~ — **brak osobnej tabeli na start**; raport = projekcja skanu (+ opcjonalnie cache pliku później)

**Compare** nie wymaga osobnej tabeli: liczony on-the-fly z findings dwóch skanów (ten sam `targetId`).

---

## 8. Walidacja i część badawcza

### Aplikacje podatne (targets testowe)

- OWASP Juice Shop
- DVWA
- WebGoat

### Eksperyment

1. Uruchom skaner na przygotowanej aplikacji.
2. Porównaj wykrycia z znanymi podatnościami.
3. Policz false positives / false negatives.
4. Zmierz czas skanowania.
5. (Zakres 12) porównaj z wybranym narzędziem referencyjnym (np. ZAP / Nuclei).

### Metryki

| Metryka | Znaczenie |
|---------|-----------|
| Precision | Odsetek poprawnych wykryć wśród zgłoszonych |
| Recall | Odsetek realnych podatności, które wykryto |
| F1-score | Połączenie precision i recall |
| False Positive Rate | Częstość błędnych zgłoszeń |
| Scan Time | Czas trwania skanu |

---

## 9. Bezpieczeństwo samego skanera (wymagania niefunkcjonalne / inżynieryjne)

Domyślnie i obowiązkowo:

- cel może być lokalny albo pod publiczną domeną DNS,
- blokada adresów prywatnych / link-local / cloud metadata,
- limity zapytań (rate limiting),
- izolacja przeglądarki (Playwright),
- brak „agresywnych” testów poza kontrolowanym środowiskiem.

To samo w sobie jest elementem inżynierskim pracy.

---

## 10. Szacunek czasu (orientacyjny)

| Etap | Czas |
|------|------|
| Analiza i architektura | 1–2 tyg. |
| Backend + DB | 2–3 tyg. |
| Crawler | ~2 tyg. |
| Moduły detekcji | 3–5 tyg. |
| Frontend + raporty | 2–3 tyg. |
| Testy i eksperymenty | ~2 tyg. |
| Dokumentacja pracy | 2–3 tyg. |
| **Razem** | **~14–20 tygodni** |

---

## 11. Wersja „do promotora” (skrót formalny)

**Nazwa tematu:**  
Projekt i implementacja systemu do automatycznego wykrywania podatności bezpieczeństwa aplikacji internetowych.

**Opis:**  
Celem jest zaprojektowanie i implementacja autorskiego systemu DAST do automatycznego wykrywania podatności aplikacji internetowych. System analizuje wskazaną aplikację, wykrywa strukturę (endpointy, formularze, parametry) i przeprowadza kontrolowane testy. Kluczowe: modułowy silnik skanujący (SQLi, XSS, headers, CORS, IDOR), UI do zarządzania skanami i raportami. Inspiracja: ZAP / Burp / Nuclei, ale własny silnik i analiza wyników.

**Technologie:** TypeScript/Node.js, NestJS, React, Playwright, Axios, PostgreSQL, Redis/BullMQ, Docker, Jest/Vitest.

---

## 12. Linki / referencje z notatek

| Źródło | Rola |
|--------|------|
| https://beaglesecurity.com | Przykład produktu / inspiracja rynkowa |
| OWASP ZAP, Burp Suite, Nuclei, Invicti | Narzędzia do przeglądu i porównania |
| OWASP Top 10 / OWASP WSTG | Podstawa zakresu testów |
| OWASP Juice Shop, DVWA, WebGoat | Środowiska testowe |
| medium.com / securityboulevard.com (ogólne wzmianki w notatkach) | Materiał inspiracyjny — przy cytowaniu w pracy użyć konkretnych artykułów |

---

## 13. Decyzje otwarte (do ustalenia później)

- [x] Frontend: **React (Vite)**, nie Next — SaaS poza zakresem
- [x] Monorepo: `apps/web`, `apps/api`, `packages/engine`, `infra/`
- [x] Package manager: **Yarn workspaces**
- [x] Auth panelu / konta użytkowników: **brak w MVP**
- [x] Historia: skany per target + **compare/diff** (nie bogata analityka)
- [x] Raport = eksport ze skanu, bez osobnego archiwum raportów
- [ ] Finalna nazwa produktu / brandingu UI
- [ ] ORM: Prisma (preferowany) vs TypeORM
- [ ] Czy Authentication Security Testing wchodzi do MVP, czy do rozbudowy
- [ ] Czy scoring ryzyka = własna skala, częściowo CVSS, czy hybryda
- [ ] Które narzędzie referencyjne do porównania w eksperymentach (ZAP vs Nuclei vs inne)
- [ ] Czy TLS/HTTPS deep analysis i sensitive resource exposure to osobne moduły, czy część headers/crawler
- [ ] Język UI (PL/EN) vs język dokumentacji pracy (prawdopodobnie PL)
- [ ] Sposób przechowywania credentials A/B targetu (env vs encrypted column)

---

## 14. Instrukcja dla kolejnych agentów

1. Traktuj ten plik jako **źródło prawdy** o zakresie pracy inżynierskiej.
2. Nie rozszerzaj MVP poza 5–6 solidnych detektorów bez decyzji autora.
3. Nie idź w Next.js / SaaS / konta użytkowników / RBAC bez jawnej decyzji autora.
4. Używaj **Yarn**, nie pnpm.
5. Szanuj podział: UI w `apps/web`, HTTP/kolejka w `apps/api`, detekcja w `packages/engine`.
6. Skanów nie uruchamiaj w requestcie HTTP — tylko przez kolejkę + worker.
7. Historia ma sens głównie jako **compare dwóch skanów**; nie buduj dashboardów analitycznych „na zapas”.
8. Credentials A/B dotyczą **skanowanej aplikacji**, nie logowania do panelu.
9. Priorytet implementacji: scaffold Yarn monorepo → api/db/queue → engine skeleton → crawler → headers/CORS → XSS → SQLi → IDOR → compare/export → web → eksperymenty.
10. Każdy detektor: evidence + strategia false positives. Cel może być lokalny albo pod publicznym DNS.
11. Przy nowych decyzjach aktualizuj ten plik (szczególnie sekcje 5, 7, 13).

---

*Ostatnia aktualizacja kontekstu: 2026-12-13 — Yarn; MVP bez user auth; historia = compare skanów.*
