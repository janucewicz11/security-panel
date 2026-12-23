# Plan: co budujemy i w jakiej kolejności

> Ludzki plan pracy. Najpierw opis aplikacji i słownik, potem kamienie milowe.
> Każdy kamień musi być skończony, zanim następny ma sens.
> Bez kodu. Architektura jest kierunkiem, nie zamkniętym projektem.
> Zakres pracy inżynierskiej: `CONTEXT.md`.

---

## Co w ogóle budujemy

Budujemy **własną aplikację do sprawdzania bezpieczeństwa innej aplikacji internetowej**.

Wyobraź sobie sklep albo panel logowania. Taka strona może mieć dziury: złe ustawienia, formularz, który da się oszukać, dane jednego użytkownika widoczne dla drugiego. Ręcznie szuka tego człowiek. My budujemy program, który robi to **automatycznie**.

Użytkownik naszej aplikacji:

1. Wskazuje adres aplikacji, którą chce sprawdzić — lokalny albo zwykły adres w internecie, np. `https://moja-apka.example`.
2. Uruchamia sprawdzenie.
3. Czeka, aż program obejrzy tę aplikację.
4. Dostaje listę znalezionych problemów: co jest nie tak, jak poważne to jest, dowód i co poprawić.
5. Po poprawkach uruchamia sprawdzenie jeszcze raz i porównuje: czy problemów ubyło.

Cel może być lokalny (np. sklep testowy na komputerze) albo publiczny, pod zwykłą domeną DNS. Juice Shop zostaje wygodnym celem do nauki i pomiarów, ale nie jest jedynym rodzajem adresu, który da się sprawdzić.

Sama nasza aplikacja ma trzy widoczne części:

- **Panel w przeglądarce** — tu człowiek dodaje adres, klika „sprawdź”, ogląda wyniki.
- **Zaplecze** — przyjmuje polecenia z panelu, pilnuje zasad, zapisuje dane, uruchamia sprawdzanie.
- **Silnik sprawdzający** — właściwa robota: wejście na badaną stronę, oglądanie jej, testy, spisanie problemów.

Na dziś mamy tylko szkielet: panel umie zapytać zaplecze „czy żyjesz”, zaplecze umie połączyć się z bazą. Nie ma jeszcze dodawania adresów, sprawdzania stron ani listy problemów.

---

## Słownik

- **Nasza aplikacja / panel** — to, co budujemy. Ekrany w przeglądarce plus zaplecze.
- **Badana aplikacja** — cudza albo własna strona, którą sprawdzamy. To nie jest nasz panel.
- **Cel (wcześniej: target)** — zapisany w naszej bazie adres badanej aplikacji, np. „Mój sklep, https://sklep.example” albo lokalny Juice Shop. Cel mówi: *tę* aplikację będziemy sprawdzać. Bez celu nie ma sprawdzania.
- **Skan (sprawdzenie)** — jedno uruchomienie: „sprawdź ten cel teraz”. Skan ma status: czeka, trwa, skończony, nieudany. Ten sam cel można skanować wiele razy, np. przed poprawką i po poprawce.
- **Crawler / rozpoznanie** — pierwsza faza skanu. Program wchodzi na badaną stronę, zbiera podstrony, linki, formularze i pola. Efekt: mapa „co tu w ogóle jest”. Bez mapy nie wiadomo, co testować.
- **Test / detektor** — jeden rodzaj sprawdzenia, np. „czy są nagłówki bezpieczeństwa” albo „czy da się wstrzyknąć skrypt”. Każdy detektor szuka jednego typu problemu.
- **Problem (wcześniej: finding)** — jeden znaleziony błąd albo podejrzenie błędu. Ma nazwę, wagę (niska/średnia/wysoka), adres miejsca, opis i zalecenie naprawy.
- **Dowód (evidence)** — fragment tego, co program zobaczył: odpowiedź serwera, brakujący nagłówek, zachowanie strony. Bez dowodu wynik jest tylko opinią.
- **Wynik skanu** — cały zestaw: status skanu, ile stron obejrzano, lista problemów.
- **Porównanie** — zestawienie dwóch skanów tego samego celu: co jest nowe, co zniknęło, co zostało.
- **Raport** — wynik jednego skanu do zabrania poza panelem, najpierw jako plik danych, później ewentualnie PDF.
- **Zaplecze / API** — część serwerowa. Panel nie gada ze skanerem bezpośrednio; wysyła prośby do zaplecza, a zaplecze odpowiada danymi.
- **Baza danych** — trwała pamięć: cele, skany, problemy, dowody. Po restarcie nic nie znika.
- **Kolejka** — lista zadań „zrób ten skan”. Skan trwa długo, więc panel nie czeka w jednym kliknięciu. Zlecenie ląduje w kolejce, a osobny proces je wykonuje.
- **Worker** — proces w tle, który bierze zadanie z kolejki i uruchamia silnik.
- **Silnik** — kod, który naprawdę ogląda badaną aplikację. Panel i zaplecze go zlecają; same nie klikają po cudzej stronie.
- **Playwright** — biblioteka, która steruje prawdziwą przeglądarką (Chrome) bez człowieka. Potrzebna, bo wiele stron nie jest prostym HTML-em: treść, linki i formularze pojawiają się dopiero po uruchomieniu JavaScriptu. Zwykłe „pobierz stronę” wtedy widzi pustkę. Playwright klika, czeka, czyta to, co widzi użytkownik. Przyda się też później, żeby sprawdzić, czy wstrzyknięty skrypt naprawdę się wykonał, a nie tylko pojawił jako tekst.
- **Zwykłe zapytanie HTTP** — prostsze pobranie strony albo nagłówków, bez pełnej przeglądarki. Wystarczy do części testów, np. „jakie nagłówki zwraca serwer”.
- **Fałszywy alarm** — program zgłasza problem, którego nie ma. W pracy inżynierskiej to ważne: lepiej mniej detektorów, ale wiarygodnych.

---

## Jak program w ogóle „czyta” badaną stronę

Tego jeszcze nie ma w kodzie. Docelowo wygląda to tak:

1. Człowiek zapisuje cel, podając adres badanej aplikacji. Nazwa bierze się z domeny.
2. Człowiek uruchamia skan tego celu.
3. Silnik otwiera adres. Najpierw prostym zapytaniem; jeśli strona jest „żywa” i składa się w przeglądarce, używa Playwrighta.
4. Silnik zbiera to, co widać: podstrony, formularze, pola, odpowiedzi serwera, nagłówki.
5. Na tej mapie uruchamia wybrane testy.
6. Każdy test, który coś znajdzie, zapisuje problem i dowód.
7. Panel pokazuje listę. Człowiek może wejść w jeden problem i zobaczyć szczegóły.

Czyli: **nie czytamy kodu źródłowego badanej aplikacji**. Patrzymy na nią tak, jak użytkownik i przeglądarka: wchodzimy, klikamy, czytamy odpowiedzi.

---

## Czego jeszcze nie wiemy i nie udajemy, że wiemy

Pomysł jest jasny. Szczegóły techniczne dopniemy przy kamieniach, nie teraz na zapas:

- dokładny wygląd ekranów,
- czy pierwsza wersja crawlera wystarczy zwykłym pobieraniem stron, czy od razu potrzebuje Playwrighta,
- jak dokładnie przechowamy ewentualne loginy testowe do badanej aplikacji (potrzebne dopiero przy teście „czy użytkownik A widzi dane użytkownika B”).

Kierunek zostaje: panel, zaplecze, baza, silnik osobno. To jest propozycja podziału pracy, nie zamknięty projekt techniczny.

---

## Kamienie milowe

Każdy kamień kończy się czymś, co da się pokazać. Następny kamień ma sens dopiero wtedy.

### Kamień 0 — Szkielet (już jest)

Działa panel, zaplecze, baza, Redis, lint. Panel umie sprawdzić, czy zaplecze i baza żyją.

**Po co następny krok:** bez miejsca na dane i bez działającego zaplecza nie ma gdzie zapisać celu.

### Kamień 1 — Da się zapisać cel

W panelu da się dodać badaną aplikację, podając sam adres. Nazwa bierze się z domeny. Adres może być lokalny albo publiczny. Przy edycji da się zmienić nazwę, adres i dopisać notatkę. Zwykłe usunięcie chowa cel z listy, ale rekord zostaje w bazie. Lista celów zostaje po odświeżeniu.

**Osiągnięte:** mamy zapisane, *co* będziemy sprawdzać.  
**Dlaczego to pierwsze:** skan bez zapisanego celu nie ma do czego wracać ani czego porównywać.

### Kamień 2 — Da się zlecić skan i zobaczyć jego status

Przy celu jest przycisk uruchomienia. Powstaje skan ze statusem. Na razie skan może nic nie wykrywać — ważne, że da się go zlecić, zobaczyć „czeka / trwa / skończony” i wrócić do historii skanów tego celu.

**Osiągnięte:** jest przebieg „zleć → poczekaj → wróć do wyniku”, nawet jeśli wynik jest jeszcze pusty.  
**Dlaczego przed silnikiem:** inaczej silnik nie ma gdzie oddać rezultatu, a panel nie ma czego pokazać.

### Kamień 3 — Skan dzieje się w tle

Zlecenie nie zamraża panelu. Osobny proces w tle bierze skan z kolejki i zmienia jego status. Panel odpytuje: czy już skończone.

**Osiągnięte:** długie sprawdzanie nie blokuje aplikacji.  
**Dlaczego przed prawdziwym silnikiem:** prawdziwe oglądanie strony trwa; jeśli włożymy je w zwykłe kliknięcie, panel będzie wisiał.

### Kamień 4 — Silnik umie wejść na badaną stronę i oddać pusty, ale prawdziwy wynik

Silnik dostaje adres celu, wchodzi na stronę główną, potwierdza że żyje, oddaje prosty wynik: udało się / nie udało się, ewentualnie podstawowe informacje o odpowiedzi. Zaplecze zapisuje to przy skanie. Panel pokazuje, że skan naprawdę dotknął badanej aplikacji.

**Osiągnięte:** łańcuch panel → zaplecze → tło → badana strona → zapis → panel.  
**Dlaczego przed crawlerem i testami:** najpierw musi działać samo połączenie z badaną aplikacją.

### Kamień 5 — Silnik buduje mapę badanej aplikacji

Zamiast jednej strony głównej silnik zbiera kilka podstron, linki i formularze, z limitem głębokości i tylko w obrębie tego celu. Panel może pokazać, ile stron znaleziono.

**Osiągnięte:** wiadomo, co testować.  
**Dlaczego przed większością testów:** test formularza albo pola nie zadziała, jeśli nie umiemy tych pól znaleźć. Tu rozstrzygniemy też, czy wystarczy zwykłe pobieranie stron, czy potrzebny jest Playwright.

### Kamień 6 — Pierwszy prawdziwy test: nagłówki bezpieczeństwa

Silnik sprawdza odpowiedzi badanej aplikacji pod kątem brakujących albo słabych nagłówków ochronnych. Każdy problem ma wagę, opis, dowód i zalecenie. Panel pokazuje listę problemów i szczegóły jednego z nich.

**Osiągnięte:** pierwszy wynik, który wygląda jak prawdziwy audyt, a nie jak atrapa.  
**Dlaczego ten test pierwszy:** jest zrozumiały, da się go sprawdzić na Juice Shop albo nawet na własnej stronie i rzadko daje fałszywe alarmy.

### Kamień 7 — Kolejne testy, jeden po drugim

Dopiero gdy pierwszy test działa od zlecenia do ekranu szczegółów, dokładamy następne:

- ustawienia CORS (czy obca strona może czytać dane z badanej aplikacji),
- XSS (czy da się wstrzyknąć skrypt; tu Playwright jest potrzebny do sprawdzenia, czy skrypt się wykonuje),
- SQL Injection (czy da się namieszać w zapytaniu do bazy; tylko na aplikacji testowej),
- IDOR (czy użytkownik A widzi dane użytkownika B; dopiero tu potrzebne dwa konta testowe badanej aplikacji).

**Osiągnięte:** skaner wykrywa kilka różnych, ważnych klas problemów.  
**Zasada:** lepiej skończyć jeden test porządnie niż zacząć pięć naraz.

### Kamień 8 — Porównanie dwóch skanów tego samego celu

Po poprawce w badanej aplikacji uruchamiamy skan drugi raz. Panel pokazuje: co zniknęło, co zostało, co jest nowe.

**Osiągnięte:** da się śledzić, czy problemów ubyło.  
**Dlaczego po prawdziwych wynikach:** bez stabilnych problemów z pierwszego i drugiego skanu nie ma czego porównywać.

### Kamień 9 — Raport z jednego skanu

Da się pobrać wynik skanu jako plik: cel, data, lista problemów, dowody, zalecenia.

**Osiągnięte:** wynik da się zabrać poza panel, np. do pracy albo do poprawiania aplikacji.

### Kamień 10 — Sprawdzenie na aplikacji testowej i liczby do pracy

Uruchamiamy skaner na Juice Shop (i ewentualnie drugim celu). Spisujemy, co znalazł, czego nie znalazł, ile było fałszywych alarmów i ile trwał skan.

**Osiągnięte:** da się uczciwie napisać, jak dobry jest system. To zamyka część inżynierską, nie tylko „aplikacja się klika”.

---

## Czego ten plan nie obiecuje

- kont użytkowników panelu,
- dorównania Burp/ZAP,
- ładnego dashboardu zanim będą prawdziwe wyniki.
