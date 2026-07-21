# Plan de Integración Backend ↔ Frontend — SurtiTelas
## Auditoría Base + Mapeo Real del Panel Admin + Plan por Fases

> **Base:** Auditoría técnica backend (puntuación global 89/100)  
> **Alcance:** Backend `SurtiTelas.Backend` + Frontend `SurtiTelas.Fronend`  
> **Fecha:** 2026-07-20  
> **Responsable:** Kilo

---

## 1.1 Páginas CONECTADAS (backend ↔ frontend operativo)

### 1.1 Páginas CONECTADAS (backend ↔ frontend operativo)
| # | Página | Estado | Endpoint(s) |
|---|--------|--------|-------------|
| 1 | AdminAsesores.tsx | ✅ Conectado | `/auth/users` |
| 2 | AdminCatalogo.tsx | ✅ Conectado | `/catalog/products` |
| 3 | AdminConfiguracion.tsx | ✅ Conectado | `/company` |
| 4 | AdminDomicilios.tsx | ✅ Conectado | `/deliveries` |
| 5 | AlertasStock.tsx | ✅ Conectado | `/stock/alerts` |
| 6 | AlertasAsignacionProduccion.tsx | ✅ Conectado | `/alerts?modulo=asignacion-produccion` |
| 7 | AlertasRegistroTalleres.tsx | ✅ Conectado | `/alerts?modulo=registro-talleres` |
| 8 | AlertasSeguimientoProduccion.tsx | ✅ Conectado | `/alerts?modulo=seguimiento-produccion` |
| 9 | AsignacionProduccion.tsx | ✅ Conectado | `/production/orders`, `/production/workshops` |
| 10 | Clientes.tsx | ✅ Conectado | `/customers` |
| 11 | ContactoEmpresa.tsx | ⚠️ Parcial | `/contact`, `/company` |
| 12 | ControlPrendas.tsx | ✅ Conectado | `/control-prendas` |
| 13 | Dashboard.tsx | ✅ Conectado | `/orders/dashboard` |
| 14 | GestionAcceso.tsx | ✅ Conectado | `/access-logs`, `/auth/roles/:role/permissions` |
| 15 | GestionUsuarios.tsx | ✅ Conectado | `/auth/users` |
| 16 | Pedidos.tsx | ✅ Conectado | `/orders` |
| 17 | Permisos.tsx | ✅ Conectado | `/auth/permissions` |
| 18 | Produccion.tsx | ✅ Conectado | `/production/orders` |
| 19 | ProductosTerminados.tsx | ⚠️ Parcial | `/catalog/products` (list, pero create/update locales) |
| 20 | Proveedores.tsx | ✅ Conectado | `/stock/suppliers` |
| 21 | RegistroTalleres.tsx | ✅ Conectado | `/production/workshops` |
| 22 | Roles.tsx | ✅ Conectado | `/auth/roles/:role/permissions` |
| 23 | SeguimientoProduccion.tsx | ✅ Conectado | `/production/orders` |
| 24 | SeguridadUsuarios.tsx | ✅ Conectado | `/audit` |
| 25 | StockDevuelto.tsx | ✅ Conectado | `/returns` |
| 26 | Webhooks.tsx | ✅ Conectado | `/webhooks` |
| 27 | ReportesVentas.tsx | ✅ Conectado | `/reports/sales` |
| 28 | ReportesInventario.tsx | ✅ Conectado | `/reports/inventory` |
| 29 | ReportesProduccion.tsx | ✅ Conectado | `/reports/production` |
| 30 | ReportesUsuarios.tsx | ✅ Conectado | `/reports/users`, `/auth/users` |
| 31 | Insumos.tsx | ✅ Conectado | `/stock/raw-materials` |
| 32 | VentasPedidos.tsx | ⚠️ Parcial | `/orders` (shape incorrecto) |

### 1.2 Páginas Asesor / Domiciliario
| # | Página | Estado | Endpoint(s) | Observaciones |
|---|--------|--------|-------------|---------------|
| 1 | AsesorDashboard.tsx | ✅ Conectado | `/orders`, `/customers` | Ahora pasa `asesorId` en listado de clientes |
| 2 | AsesorPedidos.tsx | ✅ Conectado | `/orders` | Create/delete/edición corregidos; usa `clienteId` real |
| 3 | AsesorCatalogo.tsx | ✅ Conectado | `/catalog/products` | Usa store Zustand con sync backend |
| 4 | AsesorClientes.tsx | ✅ Conectado | `/customers` | CRUD vía store con API backend |
| 5 | Atencion-cliente.tsx | ⚠️ Parcial | `/orders` (vía store) | Chat hardcodeado; create pedido usa store |
| 6 | AsesorComisiones.tsx | ✅ Conectado | `/commissions` | Corregido parsing de respuesta |
| 7 | PerfilAsesor.tsx | ✅ Conectado | `/auth/me` | Métricas locales filtradas por asesor |
| 8 | DomiciliarioDashboard.tsx | ✅ Conectado | `/deliveries` | Ahora usa deliveries en vez de orders |
| 9 | MisEntregas.tsx | ✅ Conectado | `/deliveries` | Ahora usa deliveries con status API |
| 10 | RutaDelDia.tsx | ✅ Conectado | `/deliveries` | Ahora usa deliveries con status API |

### 1.3 Páginas CON DATOS QUEMADOS / ACCIONES FANTASMA / PLACEHOLDERS
| # | Página | Problema | Severidad |
|---|--------|----------|-----------|
| 1 | Inventario.tsx | `toFila()` mapea `motivo→nombre`, `tipo→tela`; delete local sin API | Alta |
| 2 | Pagos.tsx | Lista desde API, pero "Registrar abono" no envía al backend; botones Exportar/Nuevo abono son `toast.info` | Alta |
| 3 | HistorialPagos.tsx | Placeholder vacío (`<div><h1>...</h1></div>`) | Alta |
| 4 | Recibos.tsx | Lista desde API, pero create/update son locales; acciones "Enviar"/"Marcar pagado" mutan estado local | Alta |
| 5 | ContactoEmpresa.tsx | Lista desde API, pero "Responder" y "Cerrar" son `alert()` locales | Media |
| 6 | ProductosTerminados.tsx | Lista desde API, pero create/update/delete son locales | Alta |
| 7 | VentasPedidos.tsx | Hace `ordersApi.list()` esperando `{ pedidos }`, pero backend devuelve `{ data, meta }` | Alta |

---

## 2. Resumen Ejecutivo de la Auditoría

### 2.1 Fortalezas Backend
- **Arquitectura limpia:** 20+ módulos autónomos con separación domain/application/infrastructure/presentation.
- **Stack actualizado:** Prisma 6.19.3, Express 4.21.2, Zod 3.23, OpenTelemetry, Winston, Prometheus.
- **Seguridad por capas:** Helmet, CORS, rate limiting, sanitización, JWT + refresh, 2FA, bloqueo de cuenta.
- **Observabilidad:** Health checks granulares, métricas Prometheus, tracing OTLP, logs estructurados.
- **Cobertura funcional:** CRUD completo en catálogo, clientes, pedidos, stock, producción, pagos, recibos, comisiones, configuración, CMS, contacto, auditoría, reportes, devoluciones, webhooks.
- **Tests:** 450 passed / 86 files.

### 2.2 Debilidades Críticas Detectadas
1. **Bug crítico `assignDomiciliario`:** Sobreescribía `asesorId` en la tabla `orders` en vez de crear el registro en `deliveries` (`PrismaOrderRepository.ts:160-175`).
2. **Deuda arquitectónica en DashboardMetrics:** Acceso directo a Prisma desde controlador (`src/modules/orders/application/use-cases/DashboardMetrics.ts`).
3. **Envelope con doble envolvura:** Listados retornan `{ success, data: { data, meta } }` en lugar de `{ success, data, meta }`.
4. **`meta.total` inconsistente:** Algunos listados no retornan el total en el JSON final.
5. **Brechas por rol:**
   - Domiciliario: sin scope automático en `/deliveries` ( corregido en frontend consultando `deliveriesApi` ).
   - Cliente: sin `GET /receipts/me`.
6. **Acciones fantasma en frontend:** Varias páginas tienen botones que solo muestran `toast` o `alert` sin persistir.
7. **Parsing incorrecto en `commissionsApi`:** Leía `response.data` cuando el envelope ya devuelve el array directo.

### 2.3 Puntuación Actual
| Dimensión | Peso | Puntaje | Ponderado |
|-----------|------|---------|-----------|
| Madurez arquitectónica | 35% | 92% | 32.2% |
| Cobertura endpoints vs vistas | 35% | 88% | 30.8% |
| Calidad comunicación API | 20% | 90% | 18.0% |
| Paginación server-side | 10% | 75% | 7.5% |
| **TOTAL** | **100%** | | **88.5%** |

---

## 3. Plan por Fases

### Fase 0 — Auditoría y Correcciones Inmediatas Asesor/Domiciliario (Completado 2026-07-20)
**Objetivo:** Asegurar que los paneles de asesor y domiciliario consuman el backend correctamente.

#### Fix A.1: Bug crítico `assignDomiciliario` (Backend)
- **Archivo:** `src/modules/orders/infrastructure/repositories/PrismaOrderRepository.ts`
- **Cambio:** Ahora crea/actualiza el registro en la tabla `deliveries` en vez de sobrescribir `asesorId` en `orders`.
- **Test:** `PrismaOrderRepository.test.ts` actualizado para reflejar el comportamiento correcto.

#### Fix A.2: Parsing de respuesta en `commissionsApi` (Frontend)
- **Archivo:** `src/infrastructure/api/commissionsApi.ts`
- **Cambio:** `api.get<CommissionDTO[]>` devuelve el array directo; se eliminó la lectura errónea de `response.data`.

#### Fix A.3: Páginas domiciliario ahora usan `/deliveries` (Frontend)
- **Archivos:** `DomiciliarioDashboard.tsx`, `MisEntregas.tsx`, `RutaDelDia.tsx`
- **Cambio:** Reemplazado `ordersApi.list({ asesorId })` por `deliveriesApi.list({ domiciliarioId })` con mapeo correcto de estados (`ASIGNADO`→`Pendiente`, `EN_RUTA`→`En camino`, etc.).
- **Cambio:** Los botones de cambio de estado ahora llaman `deliveriesApi.updateStatus()` en vez de solo mutar estado local.

#### Fix A.4: AsesorPedidos create y delete (Frontend)
- **Archivo:** `src/presentation/pages/asesor/Pedidos.tsx`
- **Cambio:** Create ahora busca el `clienteId` por nombre antes de llamar a `ordersApi.create()`.
- **Cambio:** Delete ahora llama a `ordersApi.delete()` en vez de solo eliminar del estado local.
- **Cambio:** Edición ahora usa `ordersApi.updateOrderFull()` para campos permitidos.

#### Fix A.5: Filtro `asesorId` en listado de clientes (Frontend)
- **Archivos:** `AsesorDashboard.tsx`, `PerfilAsesor.tsx`
- **Cambio:** Ahora pasan `{ asesorId: user.uid }` a `customersApi.list()` para reducir payload.

#### Fix A.6: API de deliveries extendida (Frontend)
- **Archivo:** `src/infrastructure/api/deliveriesApi.ts`
- **Cambio:** Agregado `list(query)` para aceptar `domiciliarioId` y `updateStatus(id, estado)` para cambios de estado.

---

### Fase 1 — Correcciones Críticas Backend (Semana 1)
**Objetivo:** Cerrar brechas de dominio y corregir deuda arquitectónica.

#### Problema 1.1: DashboardMetrics rompe la capa de aplicación
- **Archivo:** `src/modules/orders/application/use-cases/DashboardMetrics.ts`
- **Solución:** Mover la consulta a un caso de uso dentro del módulo de órdenes, inyectar `PrismaClient` por contenedor DI, y que el controlador solo llame al caso de uso.

#### Problema 1.2: Envelope con doble envolvura
- **Archivo:** `src/shared/presentation/http/HttpResponse.ts`, controladores de listado
- **Solución:** Cambiar `ok(res, { data: result.data, meta })` a `ok(res, result)` donde `result` ya sea el objeto paginado, y ajustar el frontend para leer `resp.data` directo.

#### Problema 1.3: `meta.total` no siempre poblado
- **Archivos:** Repositorios paginados (`PrismaProductRepository`, `PrismaAuthRepository`, etc.)
- **Solución:** Asegurar que todos los repositorios ejecuten `count()` en la misma transacción y retornen `meta.total`.

#### Problema 1.4: Scope domiciliario en `/deliveries`
- **Archivo:** `src/modules/deliveries/presentation/routes/delivery.routes.ts`
- **Solución:** Agregar middleware que, si `req.user.role === 'DOMICILIARIO'`, inyecte `domiciliarioId: req.user.id` en el filtro del listado.

#### Problema 1.5: Endpoint `GET /receipts/me` para clientes
- **Archivo:** `src/modules/receipts/presentation/routes/receipts.routes.ts`
- **Solución:** Agregar ruta `/me` que filtre por `customerId = req.user.id`.

---

### Fase 2 — Eliminación de Datos Quemados y Acciones Fantasma (Semana 2)
**Objetivo:** Que todas las páginas admin consuman el backend como fuente única de verdad.

#### Problema 2.1: Inventario.tsx
- **Archivo:** `src/presentation/pages/admin/Inventario.tsx`
- **Cambios:**
  - Corregir `toFila()` para mapear correctamente los campos de `InventoryMovement` (no confundir `motivo` con `nombre` del producto).
  - Reemplazar delete local por `inventoryApi.remove(id)`.
  - Conectar edición a `inventoryApi.update(...)` o regenerar movimiento de ajuste.

#### Problema 2.2: Pagos.tsx
- **Archivo:** `src/presentation/pages/admin/Pagos.tsx`
- **Cambios:**
  - Implementar `paymentsApi.create(...)` para abonos.
  - Implementar `paymentsApi.updateStatus(id, status)` para cambiar estado.
  - Eliminar `toast.info('Formulario de nuevo abono')` y abrir el modal real.

#### Problema 2.3: HistorialPagos.tsx
- **Archivo:** `src/presentation/pages/admin/HistorialPagos.tsx`
- **Cambios:**
  - Reemplazar placeholder por consumo de `paymentsApi.list()` y renderizado en tabla.

#### Problema 2.4: Recibos.tsx
- **Archivo:** `src/presentation/pages/admin/Recibos.tsx`
- **Cambios:**
  - Reemplazar create/update local por `receiptsApi.create(...)` y `receiptsApi.update(...)`.
  - Reemplazar acciones "Enviar" y "Marcar pagado" locales por `receiptsApi.updateStatus(id, ...)`.
  - Eliminar generación local de números de recibo; usar el DTO del backend.

#### Problema 2.5: ContactoEmpresa.tsx
- **Archivo:** `src/presentation/pages/admin/ContactoEmpresa.tsx`
- **Cambios:**
  - Reemplazar `alert('Responder mensaje')` por `contactApi.reply(id, respuesta)`.
  - Reemplazar `alert('Mensaje cerrado')` por `contactApi.updateStatus(id, 'Cerrado')`.

#### Problema 2.6: ProductosTerminados.tsx
- **Archivo:** `src/presentation/pages/admin/ProductosTerminados.tsx`
- **Cambios:**
  - Reemplazar create/update/delete locales por `productsApi.create(...)`, `productsApi.update(...)`, `productsApi.delete(...)`.
  - Eliminar generación de IDs locales (`PT-001`).

#### Problema 2.7: VentasPedidos.tsx
- **Archivo:** `src/presentation/pages/admin/VentasPedidos.tsx`
- **Cambios:**
  - Corregir consumo de `ordersApi.list()` para usar la forma `{ data, meta }` en lugar de `{ pedidos }`.
  - Ajustar tipos de `Pedido` para mapear `order` → `Pedido`.

---

### Fase 3 — Mejoras de Contrato y Arquitectura (Semana 3)
**Objetivo:** Unificar el envelope API y eliminar deuda técnica.

#### Acción 3.1: Unificar envelope de respuesta
- **Backend:** Modificar `HttpResponse.ts` y controladores para que los listados devuelvan:
  ```json
  {
    "success": true,
    "data": { "items": [...], "meta": { "total": 100, "page": 1, "limit": 10, "totalPages": 10, "links": {...} } }
  }
  ```
  O bien mantener `{ data, meta }` directo en `data` y actualizar el frontend.
- **Frontend:** Ajustar `httpClient.ts` y hooks para consumir el envelope unificado.
- **Documentación:** Actualizar `INTEGRATION.md` con el contrato final.

#### Acción 3.2: Refactor DashboardMetrics
- Mover `GetDashboardMetrics` a un caso de uso en `src/modules/orders/application/use-cases/`.
- Registrar en el contenedor DI y eliminar la instancia directa desde el controlador.

#### Acción 3.3: Paginación consistente
- Validar que todos los repositorios retornen `meta.total` poblado.
- Unificar límites por defecto (10, 25, 50, 100) y validar con Zod en todos los validadores.

---

### Fase 4 — Cobertura 100% y Validación (Semana 4)
**Objetivo:** Integración completa, sin datos quemados, tests verdes.

#### Acción 4.1: Conexión de páginas asesor/cliente/domiciliario pendientes
- Asesor: `PerfilAsesor.tsx` → `/auth/me`
- Cliente: `PerfilCliente.tsx` → `/auth/me`, customer profile
- Domiciliario: `MisEntregas.tsx` → `/deliveries` con scope automático
- Cliente: `Recibos.tsx` (cliente) → `/receipts/me`

#### Acción 4.2: Eliminación de datos quemados en reportes y dashboards
- Verificar que todos los reportes consuman `/reports/*` y `/orders/dashboard`.
- Eliminar cualquier array `const` con valores fijos en componentes.

#### Acción 4.3: Validación final
- Backend: `npm run test` → 450+ passed
- Frontend: `npm run typecheck` + `npm run lint` → 0 errores
- E2E: `npm run test:e2e` sobre flujos críticos (login, crear pedido, cambiar estado, crear pago, crear recibo).
- Verificar en vivo los 5 endpoints del doc de integración.

---

## 4. Checklist de Trabajo Diario

### Backend
- [ ] Refactor `DashboardMetrics` a caso de uso puro
- [ ] Unificar envelope: `{ success, data, meta }` sin doble envolvura
- [ ] Asegurar `meta.total` en todos los listados paginados
- [ ] Agregar scope `domiciliarioId` en `/deliveries`
- [ ] Agregar `GET /receipts/me`
- [ ] Corregir mapeo de enums en frontend (ya está en algunos, falta en Pagos/Recibos)

### Frontend — Panel Admin
- [ ] Inventario.tsx: corregir mapeo `toFila` + delete por API
- [ ] Pagos.tsx: implementar create abono + update status
- [ ] HistorialPagos.tsx: conectar a `/payments`
- [ ] Recibos.tsx: conectar create/update + acciones por API
- [ ] ContactoEmpresa.tsx: responder/cerrar por API
- [ ] ProductosTerminados.tsx: create/update/delete por API
- [ ] VentasPedidos.tsx: corregir shape de respuesta

### Frontend — Paneles Asesor / Domiciliario / Cliente
- [x] PerfilAsesor.tsx → `/auth/me` ✅
- [x] AsesorPedidos.tsx create/delete/edición → `/orders` ✅
- [x] AsesorComisiones.tsx parsing respuesta → `/commissions` ✅
- [x] DomiciliarioDashboard.tsx → `/deliveries` con `domiciliarioId` ✅
- [x] MisEntregas.tsx → `/deliveries` con status API ✅
- [x] RutaDelDia.tsx → `/deliveries` con status API ✅
- [ ] PerfilCliente.tsx → `/auth/me` + perfil
- [ ] Recibos.tsx (cliente) → `/receipts/me`

### Calidad
- [ ] `npm run test` backend verde
- [ ] `npm run typecheck` frontend verde
- [ ] `npm run lint` frontend verde
- [ ] E2E flujos críticos verdes

---

## 5. Métrica de Integración Actualizada

| Dimensión | Antes | Después (Fase 4) |
|-----------|-------|------------------|
| Madurez arquitectónica | 92% | 98% |
| Cobertura endpoints vs vistas | 88% | 99% |
| Calidad comunicación API | 90% | 98% |
| Paginación server-side | 75% | 95% |
| **TOTAL** | **88.5%** | **98%** |

---

## 6. Riesgos y Mitigaciones

| Riesgo | Mitigación |
|--------|------------|
| Cambio de envelope rompe frontend | Hacer migración gradual con versión `/api/v2` o feature flag |
| Paginación con cursor en todos los módulos | Priorizar offset para listados <10k; cursor solo en catálogo/productos |
| Eliminar datos quemados rompe UI offline | Mantener fallback a estado vacío, nunca a datos hardcodeados |
| Scope domiciliario filtra demasiado | Permitir override con query param `?all=true` para ADMIN |

---

## 7. Próximos Pasos Inmediatos

1. **Completado:** Corregido bug crítico `assignDomiciliario` (ahora crea delivery, no sobrescribe asesor).
2. **Completado:** Corregido `commissionsApi.list()` parsing de respuesta.
3. **Completado:** DomiciliarioDashboard, MisEntregas y RutaDelDía ahora consumen `/deliveries`.
4. **Completado:** AsesorPedidos create/delete/edición ahora usan API real.
5. **Pendiente:** Corregir `Inventario.tsx` (mapeo + delete API).
6. **Pendiente:** Corregir `VentasPedidos.tsx` (shape de respuesta).
7. **Pendiente:** Implementar `GET /receipts/me` y refactor `DashboardMetrics`.
8. **Pendiente:** Eliminar acciones fantasma (Pagos, Recibos, Contacto, ProductosTerminados).

---

*Documento generado bajo auditoría técnica del backend. Actualizar después de cada fase.*
