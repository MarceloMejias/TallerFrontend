# La Boleta del Tiempo

Aplicación web experimental para explorar cómo han cambiado los precios de alimentos en Chile entre 2016 y 2026. Permite comparar el costo de una canasta por año, región y canal de compra, y contrastar esa evolución con indicadores económicos oficiales.

> **Alcance:** herramienta educativa y exploratoria. Los precios de referencia y las canastas no representan una cotización comercial ni asesoría financiera.


## Recorrido de la aplicación

- **Carro de compras (`/`):** agrega productos, ajusta cantidades, busca alimentos y carga canastas tipo: Once, Asado, Fin de mes y Despensa.
- **Panorama e IPC (`/dashboard`):** revisa indicadores económicos y el impacto de la variación de precios sobre la canasta.
- **Índice de precios (`/implementacion`):** filtra, ordena y compara la evolución histórica de alimentos entre supermercado y feria libre.
- **Poder de un billete (`/billete`):** explora cómo cambia la cantidad de productos que se pueden comprar con un monto fijo.
- **Fuentes y API Lab (`/fuentes`):** consulta el catálogo de fuentes y prueba las conexiones externas y el mapeo de sus respuestas.

La navegación incluye selección de región y año base, consulta de UF para una fecha exacta, actualización de datos y un modo de simulación que muestra qué productos no cabrían en una compra actual con el presupuesto histórico.

## Stack tecnológico

| Capa | Tecnologías |
| --- | --- |
| Cliente | React 19, TypeScript 5, Vite 6 |
| UI y estilos | Material UI 6, Emotion, Bootstrap 5 (grid y utilidades), Roboto |
| Iconografía | Phosphor Duotone para controles e ilustraciones 3D de alimentos de [Wicked Food Collection](https://food.getwicked.app/) para productos reconocidos |
| Fechas y navegación | MUI X Date Pickers 7, Day.js, React Router 7 |
| HTTP | Axios |
| BFF | NestJS 10, TypeScript, `@nestjs/axios`, Axios y RxJS |
| Datos | APIs públicas; no requiere base de datos propia |

## Arquitectura

El repositorio contiene dos aplicaciones independientes:

- `frontend-client/`: SPA que presenta las vistas y mantiene el estado compartido mediante Context API. El cliente HTTP centralizado se encuentra en `src/services/bffClient.ts`.
- `bff-service/`: Backend for Frontend NestJS. Expone DTOs para el cliente, consulta las fuentes externas, normaliza sus respuestas mediante mappers y dispone de snapshots de contingencia.

El BFF intenta obtener datos en vivo y comunica su estado. Si una fuente externa falla o no responde a tiempo, puede servir datos de respaldo; la interfaz señala cuando los datos están degradados o provienen de fallback.

### Fuentes de datos

- **ODEPA:** precios al consumidor publicados en el portal de datos abiertos CKAN, por año y región.
- **Banco Central de Chile / INE:** series de indicadores, incluyendo UF, dólar e IPC, consultadas mediante Findic.cl y Mindicador.cl.
- **BCN / Dirección del Trabajo:** referencias legales usadas para auditar los valores de ingreso mínimo y jornada laboral.
- **Wicked Food Collection:** ilustraciones 3D remotas servidas por su sitio (requieren conexión). Los productos sin coincidencia directa usan una ilustración según su categoría; si una imagen no carga, se muestra un icono Phosphor de respaldo. Los emojis de alimentos del DTO no se renderizan en la interfaz.

Consulta el catálogo y los enlaces de origen desde **Fuentes y API Lab**. La disponibilidad, cobertura y fecha de actualización dependen de cada proveedor.

## Requisitos

- Node.js y npm instalados.
- Acceso a internet para consultar datos externos; la aplicación puede usar snapshots de respaldo si alguna fuente no está disponible.

## Ejecución local

Instala las dependencias de ambos proyectos (solo la primera vez):

```bash
npm --prefix bff-service install
npm --prefix frontend-client install
```

Desde la raíz, inicia el BFF y el cliente a la vez:

```bash
node scripts/dev.mjs
```

El cliente queda disponible normalmente en `http://localhost:5173` y la API en `http://localhost:3000/api`. Presiona `Ctrl+C` para detener ambos servicios.

### Variables de entorno

| Aplicación | Variable | Predeterminado | Descripción |
| --- | --- | --- | --- |
| BFF | `PORT` | `3000` | Puerto HTTP del servidor. |
| Cliente | `VITE_BFF_API_URL` | `http://localhost:3000/api` | URL base del BFF, incluido el prefijo `/api`. |

Para cambiar la URL del BFF en el cliente, crea `frontend-client/.env.local`, por ejemplo:

```dotenv
VITE_BFF_API_URL=http://localhost:3000/api
```

## API del BFF

Todas las rutas usan el prefijo `/api`:

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/cost-of-living/overview` | Resumen de indicadores, referencias anuales y precios por región. Acepta `region` y `refresh=true`. |
| `GET` | `/cost-of-living/food-prices` | Precios de alimentos; acepta `region`. |
| `GET` | `/cost-of-living/sources` | Catálogo de fuentes, recursos ODEPA y referencias legales. |
| `GET` | `/cost-of-living/sources/probe` | Prueba una fuente externa. Acepta `target` y parámetros opcionales como `year`, `region`, `code`, `date` y `limit`. |
| `GET` | `/cost-of-living/indicators/:code` | Historial de un indicador. |
| `GET` | `/cost-of-living/indicators/:code/by-date` | Valor del indicador para una fecha; acepta `date`. |

Ejemplo:

```bash
curl http://localhost:3000/api/cost-of-living/overview
```

## Verificación

Construir el cliente:

```bash
cd frontend-client
npm run build
```

Construir el BFF y ejecutar sus pruebas:

```bash
cd bff-service
npm run build
npm test
```

El script de pruebas del BFF ejecuta las pruebas compiladas en `dist`.
