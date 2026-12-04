export interface OdepaResourceMetaApiDto {
  id: string;
  name?: string;
  description?: string;
  format?: string;
  datastore_active?: boolean;
  created?: string;
  last_modified?: string;
}

export interface OdepaPackageApiDto {
  id: string;
  name: string;
  title?: string;
  resources: OdepaResourceMetaApiDto[];
}

export interface OdepaPackageSearchApiDto {
  help?: string;
  success: boolean;
  result: {
    count: number;
    results: OdepaPackageApiDto[];
  };
}

export interface OdepaRawRecordApiDto {
  _id?: number;
  Anio?: string | number;
  Mes?: string | number;
  Semana?: string | number;
  'Fecha inicio'?: string;
  'Fecha termino'?: string;
  Fecha?: string;
  'ID region'?: string | number;
  Region?: string;
  Región?: string;
  region?: string;
  Sector?: string;
  'Tipo de punto monitoreo'?: string;
  'Tipo de punto de monitoreo'?: string;
  Establecimiento?: string;
  canal?: string;
  Grupo?: string;
  grupo?: string;
  Producto?: string;
  producto?: string;
  Unidad?: string;
  'Unidad de comercializacion'?: string;
  unidad?: string;
  'Precio minimo'?: string | number;
  precio_minimo?: string | number;
  'Precio maximo'?: string | number;
  precio_maximo?: string | number;
  'Precio promedio'?: string | number;
  precio_promedio?: string | number;
  [key: string]: unknown;
}

export interface OdepaDatastoreSearchApiDto {
  help?: string;
  success: boolean;
  result: {
    resource_id: string;
    total?: number;
    records: OdepaRawRecordApiDto[];
  };
}
