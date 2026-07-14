-- CreateIndex
CREATE INDEX "customers_asesor_id_estado_idx" ON "customers"("asesor_id", "estado");

-- CreateIndex
CREATE INDEX "orders_estado_fecha_asesor_id_idx" ON "orders"("estado", "fecha", "asesor_id");

-- CreateIndex
CREATE INDEX "products_stock_status_publicado_idx" ON "products"("stock_status", "publicado");
