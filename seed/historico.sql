-- OPCIONAL: espalha pelos últimos 30 dias as visualizações e os cliques criados pelo seed nas últimas 24 horas.
-- Pela API tudo nasce com a data de hoje; isto deixa o gráfico "Visualizações nos últimos 14 dias" com histórico.
-- Não mexe em nada mais antigo que 24 horas. Uso (MySQL do Docker):
--   docker exec -i nextune-mysql mysql -uroot nextune < nextune-dados-demo/historico.sql
UPDATE interacao
   SET data_criacao = DATE_SUB(data_criacao, INTERVAL FLOOR(RAND() * 30) DAY)
 WHERE data_criacao > DATE_SUB(NOW(), INTERVAL 1 DAY);

UPDATE evento
   SET data_evento = DATE_SUB(data_evento, INTERVAL FLOOR(RAND() * 30) DAY)
 WHERE data_evento > DATE_SUB(NOW(), INTERVAL 1 DAY);
