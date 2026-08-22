import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-dialog-productos-nota',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
  ],
  templateUrl: './dialog-productos-nota.html',
  styleUrl: './dialog-productos-nota.scss',
})
export class DialogProductosNota {

  private dialogRef = inject(
    MatDialogRef<DialogProductosNota>
  );

  data = inject(MAT_DIALOG_DATA);

  displayedColumns = [
    'producto',
    'cantidad',
    'tipo_movimiento',
    'precio',
    'subtotal',
  ];


  cerrar(): void {
    this.dialogRef.close();
  }


  getPrecio(movimiento: any): number {

    const notaTipo = this.data.nota?.tipo_nota;

    if (notaTipo === 'compra') {
      return Number(movimiento.precio_compra ?? 0);
    }

    return Number(movimiento.precio_venta ?? 0);
  }


  getSubtotal(movimiento: any): number {

    const cantidad = Number(
      movimiento.cantidad ?? 0
    );

    return cantidad * this.getPrecio(movimiento);
  }


  getTotal(): number {

    return (this.data.nota?.movimientos ?? [])
      .reduce(
        (total: number, movimiento: any) =>
          total + this.getSubtotal(movimiento),
        0
      );

  }


  getTipoMovimiento(tipo: string): string {

    switch (tipo) {

      case 'ingreso':
        return 'Ingreso';

      case 'salida':
        return 'Salida';

      default:
        return tipo;
    }

  }

}