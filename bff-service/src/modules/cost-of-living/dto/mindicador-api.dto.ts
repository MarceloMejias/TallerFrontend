export interface MindicadorMetricNodeApiDto {
  codigo: string;
  nombre: string;
  unidad_medida: string;
  fecha: string;
  valor: number;
}

export interface MindicadorSummaryApiDto {
  version: string;
  autor: string;
  fecha: string;
  uf?: MindicadorMetricNodeApiDto;
  ivp?: MindicadorMetricNodeApiDto;
  dolar?: MindicadorMetricNodeApiDto;
  euro?: MindicadorMetricNodeApiDto;
  ipc?: MindicadorMetricNodeApiDto;
  utm?: MindicadorMetricNodeApiDto;
  imacec?: MindicadorMetricNodeApiDto;
  tpm?: MindicadorMetricNodeApiDto;
  libra_cobre?: MindicadorMetricNodeApiDto;
  tasa_desempleo?: MindicadorMetricNodeApiDto;
  bitcoin?: MindicadorMetricNodeApiDto;
}

export interface MindicadorSeriesPointApiDto {
  fecha: string;
  valor: number;
}

export interface MindicadorSeriesApiDto {
  version: string;
  autor: string;
  codigo: string;
  nombre: string;
  unidad_medida: string;
  serie: MindicadorSeriesPointApiDto[];
}
