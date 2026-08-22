import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient, HttpParams } from '@angular/common/http';

@Service()
export class NotaService {
    urlBase = environment.servidor1;

    http = inject(HttpClient);

    listar(filtro: any = {}) {

    let params = new HttpParams();

    Object.keys(filtro).forEach((key) => {

      const value = filtro[key];

      if (
        value !== null &&
        value !== undefined &&
        value !== ''
      ) {
        params = params.set(key, value);
      }

    });

    return this.http.get<any>(
      `${this.urlBase}/nota`,
      { params }
    );
  }

  reportePdf(filtro: any = {}) {

    let params = new HttpParams();

    Object.keys(filtro).forEach((key) => {

      const value = filtro[key];

      if (
        value !== null &&
        value !== undefined &&
        value !== ''
      ) {
        params = params.set(key, value);
      }

    });

    return this.http.get(
      `${this.urlBase}/nota/reporte-pdf`,
      {
        params,
        responseType: 'blob',
      }
    );
  }

  reportePdfNota(id: number) {

    return this.http.get(
      `${this.urlBase}/nota/${id}/reporte-pdf`,
      {
        responseType: 'blob',
      }
    );
  }


    guardar(datos: any){
        return this.http.post(`${this.urlBase}/nota`, datos);
    }

    mostrar(id: number){
        return this.http.get<any>(`${this.urlBase}/nota/${id}`)
    }

    modificar(id: number, datos: any){
        return this.http.patch(`${this.urlBase}/nota/${id}`, datos);
    }

    eliminar(id: number){
        return this.http.delete(`${this.urlBase}/nota/${id}`);
    }
}
