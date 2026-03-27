Практична робота 12.2 Варіант 1

## Запуск
```bash
docker compose up -d
```

- `http://localhost:8080`
- `http://localhost:8080/static/wot/index.json`
- `http://localhost:8080/static/wot/td/temperature.td.jsonld`
- `http://localhost:8080/static/wot/td/lamp.td.jsonld`

## Як зупинити
```bash
docker compose down
```

## Що реалізовано
- мапінг **OpenHAB Items → WoT TD**
- генерація `properties`, `actions`, `events`
- JSON-LD `@context`
- semantic annotations через metadata namespace `wot` і `ssn`
- простий **TD Directory** (`index.json`)
- HTTP exposure через статичні файли OpenHAB
- автоматичне оновлення TD після зміни Item