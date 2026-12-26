# Changelog Ferropoly Editor

* Dependency updates
* Babel integriert für mehr Rückwärtskompatibilität
* JQuery und Needle entfernt

## v4.6.0 24.12.26 Preview
* Challenges eingeführt, ist noch Testversion

## v4.5.1 8.12.26
* Potentieller Angriff auf Login-Route unterbunden

## v4.5.0 19.11.26
* Templates: Templates von Spielen können gespeichert und wieder geladen werden
* Info Text wird neu bei Login-Screen angezeigt
* Weg vom PrimeVue Editor, neu eigener QuillEditor
* Alle Dependencies auf neustem Stand

## v4.4.0 12.11.26
* Update Location Model für Synchronisation mit opentransportdata.swiss (ferropoly-locations Projekt, https://github.com/ancasicolica/ferropoly-locations)
* Testscript für TravelLog Stresstest hinzugefügt
* Dependency Updates, inkl. Anpassung Google Log Credentials API

## v4.3.2 25.10.26
* Dependency Updates

## v4.3.1 13.9.26
* Bugfixes:
  * Kein Sentry Eintrag mehr aufgrund falschem Login
  * Timeout bei Anlegen Spiel explizit auf 12s gesetzt (Sentry)
* Dependency Updates

## v4.3.0 8.8.26
* Nicht lineare Preisliste umgesetzt (Wunsch Silvan)
* Prettier wieder entfernt und durch EditorConfig ersetzt
* Dependency Updates

## v4.2.4 21.6.26 Released
* Bugfix: finalisierte Spiele konnte Anmeldung nicht bearbeitet werden

## v4.2.3 21.6.26
* AuthTokens verbessert: mehrere Zugriffe mit gleichem Account sind möglich

## v4.2.2 12.4.26
* Google Logs verbessert

## v4.2.1 5.4.26
* Dependency Updates
* Intern: Prettier für Code Formatierung hinzugefügt
* moment.js komplett durch luxon ersetzt
* Bugfix: Demo Users werden bei Neustart nun immer neu erzeugt

## v4.2.0 22.02.26
* Spielrunden werden nummeriert
* PriceTags werden bei der Erzeugung der Preisliste berechnet (für Darstellung Karte)
* BREAKING: Team Members werden mit Name gespeichert -> Anpassung Teams Schema
* Anpassungen Logs
* Speed-Demo Game mit maximalen Settings
* Bugfix bei Notification Main
* Sentry Überwachung neu

## v4.1.0 25.9.25 (Release)
* Verlorenes Feature nachgerüstet: Update auf Filter "Verwendung" in Editor kann auf Orte in Preisliste filtern
* Diverse Models nachgeführt (für Spiel App)

## v4.0.4 30.8.25
* Help-Button wird in Menuzeile dargestellt

## v4.0.3 27.8.25
* Bugfix in edit-app

## v4.0.2 24.8.25
* Spinner bei Spielerzeugung dargestellt

## v4.0.1 24.8.25
* Diverse Bugfixes aus Tests
* über 120 neue Orte, diverse Orte korrigiert

## v4.0.0 17.8.25
Vollständig überarbeiteter Editor mit Vue3 und PrimeVue Library, zahlreiche Änderungen und Verbesserungen "unter der Haube"

* Verschiedene Verbesserungen für die Spielerstellung, wie Preislistenvorschau und sortieren der Orte
* Spielregel-Editor überarbeitet: Spielregeln können flexibler bearbeitet werden - erst nach Update des Spiel-Programmes voll benutzbar
* Team-Editor überarbeitet: übersichtlicher mit Team-Tabelle
* Spiele können exportiert und importiert werden
* Umbau auf vue3 Framework
* Neue Frontend-Libraries: Primevue und Tailwind
* Robots.txt hinzugefügt

## v3.6.3 28.4.24
* Demo Games sind auf verschiedenen Instanzen an einem anderen Tag (Test Logs auf Google Cloud)
* Log Entries fixed

## v3.6.2
* Auth Token Logs aktualisiert

## v3.6.1 Interne Verbesserungen
* HTTP Logs verbessert
* Logs in Google Cloud Logging verbunden
* ESlint Fixes

## v3.5.1 23.2.24 Release
* Grenzen für Gambling können gesetzt werden
* Dependency Updates

## v3.5.0 21.2.24
* Mehr Orte
* Neue Icons für Orte (abhängig vom Preis)

## v3.4.2 4.2.24 Release
* Bugfix: Spielleiter dürfen Spielregeln nicht verändern können (sigh...)

## v3.4.1 4.2.24 
* Bugfix: Spielleiter dürfen Anmelde-Daten nicht verändern können

## v3.4.0 4.2.24
* Verbesserung UI: Anmeldung und Spielleiter können jederzeit bearbeitet werden (#52)
* Bugfix: Import Locations funktionierte für Admins nicht

## v3.3.5 22.10.23 Release
* Parkplatz ist per Default unattraktiver: grössere Chance auf Gewinn, kleinere Gesamtsumme (Feedback Keira, SBB)

## v3.3.4 21.10.23
* makeGameplayPublic in GameplayModel added
* Update Spielregeln für Bildupload

## v3.3.3 6.10.23
* Release Candidate 1
* Bugfix Microsoft Login
* Referenz auf Testiny

## v3.3.2 5.10.23
* Bugfixes in Models

## v3.3.1 20.8.23
* Letztes Dependency Updates vor Herbst-Release, nur noch Bug-Fixes geplant

## v3.3.0 1.7.23
* PicBucket integriert: Löscht Bilder beim Löschen eines Games
* Background Bilder über eigene Route
* Dependency Updates
* Header Bilder: neue Bilder, neue Art, wie sie geladen werden
* Generierung von Demo-Games überarbeitet: mehr Games, Summary sichtbar

## v3.2.0 19.1.23
* Goodbye Facebook: das war nun ein Mail von Facebook zuviel, in welchem sie mir die Einstellung der Dienste
androhten, wenn ich die Guidelines nicht erfülle - die Guidelines, welche sich nicht verändert haben und ich seit 
Jahr und Tag ohne Probleme erfülle...


## v3.1.7 16.1.23
* Dependency Updates

## v3.1.6 15.1.23
* Login Screen überarbeitet mit Link auf auth.ferropoly.ch

## v3.1.5 3.1.23
* Bugfix in Model: getFacebookUser war Variable implizit deklariert
* Twitter und Dropbox Login dauerhaft entfernt
* Update Controls: ES-Lint und disabled Prop neu
* Fonts von static.ferropoly.ch 
* Dependency Updates, the following fixed with intention:
```
Package               Current Wanted  Latest Package Type    URL                                                                        
bootstrap             4.6.0   4.6.0   5.2.3  devDependencies https://getbootstrap.com/                                                  
vue                   2.6.14  2.6.14  3.2.45 devDependencies https://github.com/vuejs/core/tree/main/packages/vue#readme                
vue-loader            15.10.1 15.10.1 17.0.1 devDependencies https://github.com/vuejs/vue-loader                                        
vue-router            3.5.3   3.5.3   4.1.6  devDependencies https://github.com/vuejs/router#readme                                     
vue-slicksort         1.2.0   1.2.0   2.0.3  devDependencies https://vue-slicksort.netlify.app                                          
vue-template-compiler 2.6.14  2.6.14  2.7.14 devDependencies https://github.com/vuejs/vue/tree/dev/packages/vue-template-compiler#readme
vuex                  3.6.2   3.6.2   4.1.0  devDependencies https://github.com/vuejs/vuex#readme   
```

## v3.1.4 11.7.22
* Microsoft login Bugfix
* Spielregel-Text sprachlich leicht angepasst

## v3.1.3 6.6.22
* Bugfix: Logout in Passport benötigt neu Callback

## V3.1.2 5.6.22
* Bei fehlerhaftem Login gibt es neu eine Info
* Gendergerechte Sprache in Editor und auf Startseite
* Link zur Online-Anmeldung auch im Gruppeneditor sichtbar
* Bugfix: Gruppen konnten nur in finalisierten Spielen hinzugefügt werden
* Dependency Updates

## V3.1.1 8.05.2022
* Erste RC-Version Editor V3
* Hinweis, wenn Intervall für Zinsrunden und Spieldauer weniger als 10 Zinsrunden ergeben
* Diverse Bugfixes

## V3.1.0 30.04.2022
* Karte Bern (Libero 100/101) neu
* Backup / Upload Orte neu (Admin Funktion)
* Neues Titelbild "Paradeplatz"
* "Hilfe/Info" Seite erstellt
* Bei Programmstart werden die zu löschenden Spiele aus der DB entfernt
* Dependency Updates

## V3.0.0 19.9.2021
* Neubau aller Frontend-User-Interfaces: Umstellung User Interface von Angular.js auf vue.js
* Swiss Topo Landeskarte
* Neuer Editor für Spielregeln mit mehr formatierungsmöglichkeiten
* Login mit Microsoft Account 
* Neue Einstellungen für Chance/Kanzlei 
* Neue Bilder für Login und Startseite
* Dashboard für Admins
* Bower entfernt

## V2.6.1 19.12.2020
* API für Abfragen aus Webseite und Überwachung #41
* Demo Games haben ein eigenes Flag (internal.isDemo)
* Dependency Updates

## V2.6.0 16.4.2020
* Dependency Updates
* DB-Zugriff aktualisiert
* wiz-markdown fix integriert (nicht mehr verfügbar)
* Game-Log neu
* Anpassungen Models: Mailer kann nun BCC, Scheduler kennt Summary

## V2.5.1 16.4.20
* Google Plus von Authentisierung entfernt


## V2.5.0
* Games in the City of Zurich added

## V2.4.6
* Bugfixes und Update MongoDb

## V2.4.5
* Dependency Updates

## V2.4.4
Danke Soraya (Pfadi Wulp) für das den Test mit dem langen Spielnamen, dieser Bug wurde Dank Dir behoben:
* Bugfix: Bei zu langen Spielnamen stürzte der Editor beim Laden der Preisliste ab


## V2.4
* Benutzer können via Kommandozeile erzeugt werden
* Passwörter von Benutzer via Kommandozeile änderbar

## V2.3, Änderungen seit Release 2.1
* Keine Registrierung über Email-Adresse mehr möglich
* Serverseitige Fehler werden besser abgefangen und dargestellt
* Updates Komponenten
