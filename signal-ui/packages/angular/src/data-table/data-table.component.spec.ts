import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { DataTableComponent, DataTableColumn } from './data-table.component';

interface Invoice {
  id: string;
  customer: string;
  amount: number;
}

const rows: Invoice[] = [
  { id: 'inv-1', customer: 'Acme Co', amount: 500 },
  { id: 'inv-2', customer: 'Beta Inc', amount: 150 },
  { id: 'inv-3', customer: 'Cogswell', amount: 900 },
];

const columns: DataTableColumn<Invoice>[] = [
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'amount', header: 'Amount', sortable: true, align: 'right' },
];

@Component({
  standalone: true,
  imports: [DataTableComponent],
  template: `<forge-data-table
    [columns]="columns"
    [data]="data"
    [getRowId]="getRowId"
    caption="Invoices"
  ></forge-data-table>`,
})
class HostComponent {
  columns = columns;
  data = rows;
  getRowId = (row: Invoice) => row.id;
}

describe('DataTableComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('renders a caption and one row per data item', () => {
    const caption = fixture.debugElement.query(By.css('caption'));
    expect(caption.nativeElement.textContent).toContain('Invoices');
    expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(rows.length);
  });

  it('toggles aria-sort and reorders rows when a sortable header is clicked', () => {
    const headers = fixture.debugElement.queryAll(By.css('th'));
    const amountHeaderButton = headers[1].query(By.css('button'));

    amountHeaderButton.nativeElement.click();
    fixture.detectChanges();

    expect(headers[1].nativeElement.getAttribute('aria-sort')).toBe('ascending');
    const firstRowCells = fixture.debugElement.queryAll(By.css('tbody tr'))[0].queryAll(By.css('td'));
    expect(firstRowCells[1].nativeElement.textContent.trim()).toBe('150');
  });
});
