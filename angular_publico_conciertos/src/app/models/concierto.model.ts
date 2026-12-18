export interface ImagenConcierto {
  id: number;
  ruta_imagen: string;
  url: string;
}

export interface Concierto {
  id: number;
  artista: string;
  recinto: string;
  ciudad: string;
  fecha: string;
  precio_entrada: number;
  estado: 'Programado' | 'Agotado' | 'Cancelado' | string;
  notas: string;
  imagenes: ImagenConcierto[];
  reservas?: number;
}
