-- 080_station_hourly_station_sources.sql
--
-- El backfill de 079 copió a `ingest.station_hourly` filas de DGA que son
-- lecturas diarias con una hora arbitraria (por ejemplo, 18:00), no detalle
-- horario. Se eliminan de la tabla horaria; los valores siguen intactos en
-- `ingest.indicator_values`.
--
-- La tabla horaria queda para las fuentes de estación que publican
-- observaciones con hora: agromet, meteochile y redmeteo.

DELETE FROM ingest.station_hourly
WHERE source_id = 'dga';
