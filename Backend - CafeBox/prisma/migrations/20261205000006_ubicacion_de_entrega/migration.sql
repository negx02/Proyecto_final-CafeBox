ALTER TABLE `entregas`
    ADD COLUMN `entregada_latitud` DECIMAL(9, 6) NULL,
    ADD COLUMN `entregada_longitud` DECIMAL(9, 6) NULL,
    ADD COLUMN `entregada_precision` INT NULL;

ALTER TABLE `entregas`
    ADD CONSTRAINT `entregas_latitud_valida`
        CHECK (`entregada_latitud` IS NULL OR (`entregada_latitud` BETWEEN -90 AND 90)),
    ADD CONSTRAINT `entregas_longitud_valida`
        CHECK (`entregada_longitud` IS NULL OR (`entregada_longitud` BETWEEN -180 AND 180)),
    ADD CONSTRAINT `entregas_precision_no_negativa`
        CHECK (`entregada_precision` IS NULL OR `entregada_precision` >= 0);
