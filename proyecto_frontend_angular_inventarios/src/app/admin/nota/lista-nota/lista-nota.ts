import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatTableModule } from '@angular/material/table';
import {
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { NotaService } from '../../../core/services/nota.service';

import {
  DialogProductosNota,
} from './dialog-productos-nota/dialog-productos-nota';


@Component({
  selector: 'app-lista-nota',
  standalone: true,
  imports: [
    CommonModule,

    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
  ],
  templateUrl: './lista-nota.html',
  styleUrl: './lista-nota.scss',
})
export class ListaNota implements OnInit {

  private readonly notaService = inject(NotaService);
  private readonly dialog = inject(MatDialog);


  notas = signal<any[]>([]);
  total = signal(0);
  loading = signal(false);
  downloadingPdf = signal(false);


  page = signal(1);
  limit = signal(10);


  tipoNota = signal('');
  estadoNota = signal('');
  desde = signal('');
  hasta = signal('');


  displayedColumns = [
    'numero',
    'tipo',
    'fecha',
    'clienteproveedor',
    'total',
    'estado',
    'usuario',
    'acciones',
  ];


  ngOnInit(): void {
    this.listarNotas();
  }


  listarNotas(): void {

    this.loading.set(true);

    const filtro: any = {
      page: this.page(),
      limit: this.limit(),
    };


    if (this.tipoNota()) {
      filtro.tipo_nota = this.tipoNota();
    }


    if (this.estadoNota()) {
      filtro.estado_nota = this.estadoNota();
    }


    if (this.desde()) {
      filtro.desde = this.desde();
    }


    if (this.hasta()) {
      filtro.hasta = this.hasta();
    }


    this.notaService.listar(filtro).subscribe({

      next: (res: any) => {

        this.notas.set(res.data ?? []);
        this.total.set(res.total ?? 0);

        this.loading.set(false);

      },

      error: (error) => {

        console.error(
          'Error al listar notas:',
          error
        );

        this.notas.set([]);
        this.total.set(0);

        this.loading.set(false);
      },

    });

  }


  aplicarFiltros(): void {

    this.page.set(1);

    this.listarNotas();

  }


  limpiarFiltros(): void {

    this.tipoNota.set('');
    this.estadoNota.set('');
    this.desde.set('');
    this.hasta.set('');

    this.page.set(1);

    this.listarNotas();

  }


  cambiarPagina(event: PageEvent): void {

    this.page.set(
      event.pageIndex + 1
    );

    this.limit.set(
      event.pageSize
    );

    this.listarNotas();

  }


  /**
   * Abrir detalle de productos
   */
  verNota(nota: any): void {

    this.dialog.open(
      DialogProductosNota,
      {
        data: {
          nota,
        },

        width: '900px',
        maxWidth: '95vw',

        maxHeight: '90vh',

        panelClass: 'nota-dialog',
      }
    );

  }


  /**
   * Descargar PDF de una nota
   */
  descargarPdfNota(nota: any): void {

    this.notaService
      .reportePdfNota(nota.id)
      .subscribe({

        next: (blob: Blob) => {

          this.descargarArchivo(
            blob,
            `nota-${nota.id}.pdf`
          );

        },

        error: (error) => {

          console.error(
            'Error al generar PDF:',
            error
          );

        },

      });

  }


  /**
   * Descargar reporte general
   * respetando los filtros actuales
   */
  descargarReportePdf(): void {

    this.downloadingPdf.set(true);


    const filtro: any = {};


    if (this.tipoNota()) {
      filtro.tipo_nota = this.tipoNota();
    }


    if (this.estadoNota()) {
      filtro.estado_nota = this.estadoNota();
    }


    if (this.desde()) {
      filtro.desde = this.desde();
    }


    if (this.hasta()) {
      filtro.hasta = this.hasta();
    }


    this.notaService
      .reportePdf(filtro)
      .subscribe({

        next: (blob: Blob) => {

          this.descargarArchivo(
            blob,
            'reporte-notas.pdf'
          );

          this.downloadingPdf.set(false);

        },

        error: (error) => {

          console.error(
            'Error al generar reporte PDF:',
            error
          );

          this.downloadingPdf.set(false);

        },

      });

  }


  /**
   * Descargar Blob como archivo
   */
  private descargarArchivo(
    blob: Blob,
    nombreArchivo: string
  ): void {

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = nombreArchivo;

    link.click();

    window.URL.revokeObjectURL(url);

  }


  editarNota(nota: any): void {

    console.log(
      'Editar nota:',
      nota
    );

  }


  eliminarNota(nota: any): void {

    console.log(
      'Eliminar nota:',
      nota
    );

  }


  getTipoNota(tipo: string): string {

    switch (tipo) {

      case 'compra':
        return 'Compra';

      case 'venta':
        return 'Venta';

      default:
        return tipo;

    }

  }


  getEstadoNota(estado: string): string {

    switch (estado) {

      case 'activo':
        return 'Activo';

      case 'anulado':
        return 'Anulado';

      case 'pendiente':
        return 'Pendiente';

      default:
        return estado;

    }

  }


  /**
   * Calcula el total de la nota
   * porque el backend actualmente
   * no devuelve un campo total.
   */
  getTotal(nota: any): number {

    return (nota.movimientos ?? [])
      .reduce(
        (total: number, movimiento: any) => {

          const cantidad =
            Number(movimiento.cantidad ?? 0);

          const precio =
            nota.tipo_nota === 'compra'
              ? Number(
                  movimiento.precio_compra ?? 0
                )
              : Number(
                  movimiento.precio_venta ?? 0
                );

          return total + cantidad * precio;

        },
        0
      );

  }

}