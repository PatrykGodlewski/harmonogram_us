# Wygląd i dostępność — F37

Data: 2026-12-14. Status: **kryteria F37 zweryfikowane; pełne E2E repozytorium pozostaje niezaliczone**.

## Cel

Dać uczestnikom i organizatorom możliwość dopasowania wyglądu w aplikacji publicznej i panelu bez wymuszania zmiany charakterystycznej identyfikacji. Preferencje są lokalne dla przeglądarki i aplikacji, nie wymagają konta i nie są synchronizowane między urządzeniami.

## Decyzje

- Obecna paleta i fonty pozostają wartościami domyślnymi.
- Opcjonalny motyw uczelniany używa spokojnej, neutralnej palety i systemowego kroju pisma.
- Tryb kolorów ma opcje jasny, ciemny i zgodny z ustawieniem systemu.
- Ustawienia dostępności obejmują wysoki kontrast, większy tekst i ograniczenie ruchu. Ustawienie ruchu respektuje również `prefers-reduced-motion`.
- Kontrolka jest dostępna z nagłówka publicznej strony, nagłówka logowania do panelu i paska narzędzi panelu po zalogowaniu.
- Preferencje zapisuje się w `localStorage`; nie odczytuje się ich podczas renderowania serwerowego.

## Kryteria akceptacji

- Uczestnik może zmienić każdą preferencję, widzi jej skutek od razu, a ustawienia pozostają po odświeżeniu.
- Organizator ma dostęp do tego samego panelu ustawień z części publicznej i administracyjnej.
- Tryb systemowy reaguje na zmianę `prefers-color-scheme`; nieprawidłowe lub niekompletne dane zapisane w przeglądarce są bezpiecznie odrzucane na rzecz wartości domyślnych.
- Wszystkie elementy panelu są dostępne z klawiatury i mają nazwy dostępnościowe. Kolory tekstu i tła wariantów spełniają kontrast WCAG AA, a zmiana rozmiaru tekstu nie wymusza przewijania poziomego przy 320 px.
- Preferencje nie zmieniają zachowania ani autoryzacji funkcji aplikacji.

## Poza zakresem

- Synchronizacja ustawień między aplikacją publiczną a panelem, urządzeniami lub kontem.
- Zmiana treści, nawigacji, układu ani domyślnej identyfikacji wizualnej.
- Rozszerzenie istniejącej deklaracji dostępności lub audyt całego produktu.
