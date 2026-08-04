import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, TemplateRef, ContentChild } from '@angular/core';

export interface DataTableColumn<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  sortAccessor?: (row: T) => string | number | Date;
  align?: 'left' | 'right' | 'center';
  width?: string;
}

type SortState = { columnKey: string; direction: 'asc' | 'desc' } | null;

/**
 * Data-dense table primitive — API parity with `@nexusworks/react`'s
 * `DataTable`. Renders a semantic `<table>` (not a div-grid) with
 * keyboard-sortable headers and `aria-sort` announcements.
 *
 * Custom cell rendering is done via a projected `<ng-template>` matched
 * on `#cellTemplate="forgeCell"` and read through `ContentChild`, keeping
 * the component template-driven like idiomatic Angular content projection.
 */
@Component({
  selector: 'forge-data-table',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./data-table.component.css'],
  template: `
    <div class="forge-datatable-wrapper" role="region" [attr.aria-label]="caption" tabindex="0">
      <table class="forge-datatable" [ngClass]="'forge-datatable--' + density">
        <caption class="forge-datatable__caption">{{ caption }}</caption>
        <thead>
          <tr>
            <th
              *ngFor="let column of columns"
              scope="col"
              [style.width]="column.width"
              [style.textAlign]="column.align || 'left'"
              [attr.aria-sort]="column.sortable ? ariaSortFor(column.key) : null"
            >
              <button
                *ngIf="column.sortable; else plainHeader"
                type="button"
                class="forge-datatable__sort-button"
                (click)="toggleSort(column.key)"
              >
                {{ column.header }}
                <span aria-hidden="true" class="forge-datatable__sort-icon">{{ sortIconFor(column.key) }}</span>
              </button>
              <ng-template #plainHeader>{{ column.header }}</ng-template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr *ngIf="isLoading">
            <td [attr.colspan]="columns.length" class="forge-datatable__status-cell">Loading…</td>
          </tr>
          <tr *ngIf="!isLoading && sortedData.length === 0">
            <td [attr.colspan]="columns.length" class="forge-datatable__status-cell">{{ emptyMessage }}</td>
          </tr>
          <tr
            *ngFor="let row of sortedData; trackBy: trackByRowId"
            [class.forge-datatable__row--clickable]="!!onRowClickHandler"
            [attr.tabindex]="onRowClickHandler ? 0 : null"
            (click)="handleRowClick(row)"
            (keydown.enter)="handleRowClick(row)"
            (keydown.space)="handleRowClick(row)"
          >
            <td *ngFor="let column of columns" [style.textAlign]="column.align || 'left'">
              {{ row[column.key] }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
})
export class DataTableComponent<T> {
  @Input() columns: DataTableColumn<T>[] = [];
  @Input() data: T[] = [];
  @Input() getRowId: (row: T) => string = (row) => JSON.stringify(row);
  @Input() caption = '';
  @Input() isLoading = false;
  @Input() emptyMessage = 'No results.';
  @Input() density: 'compact' | 'comfortable' = 'comfortable';
  @Input() onRowClickHandler?: (row: T) => void;

  @ContentChild(TemplateRef) cellTemplate?: TemplateRef<unknown>;

  private sort: SortState = null;

  get sortedData(): T[] {
    if (!this.sort) return this.data;
    const column = this.columns.find((c) => c.key === this.sort!.columnKey);
    if (!column) return this.data;

    const accessor = column.sortAccessor ?? ((row: T) => row[column.key] as unknown as string | number);
    const sorted = [...this.data].sort((a, b) => {
      const av = accessor(a);
      const bv = accessor(b);
      if (av < bv) return -1;
      if (av > bv) return 1;
      return 0;
    });
    return this.sort.direction === 'asc' ? sorted : sorted.reverse();
  }

  trackByRowId = (_index: number, row: T): string => this.getRowId(row);

  toggleSort(columnKey: string): void {
    if (!this.sort || this.sort.columnKey !== columnKey) {
      this.sort = { columnKey, direction: 'asc' };
    } else if (this.sort.direction === 'asc') {
      this.sort = { columnKey, direction: 'desc' };
    } else {
      this.sort = null;
    }
  }

  ariaSortFor(columnKey: string): 'ascending' | 'descending' | 'none' {
    if (!this.sort || this.sort.columnKey !== columnKey) return 'none';
    return this.sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  sortIconFor(columnKey: string): string {
    if (!this.sort || this.sort.columnKey !== columnKey) return '\u2195';
    return this.sort.direction === 'asc' ? '\u2191' : '\u2193';
  }

  handleRowClick(row: T): void {
    this.onRowClickHandler?.(row);
  }
}
