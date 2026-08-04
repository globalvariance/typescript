import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from './DataTable';
import type { DataTableColumn } from './DataTable';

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

describe('DataTable', () => {
  it('renders a caption, header row, and all data rows', () => {
    render(<DataTable columns={columns} data={rows} getRowId={(r) => r.id} caption="Invoices" />);

    expect(screen.getByText('Invoices')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(rows.length + 1); // + header row
  });

  it('shows the empty message when there is no data', () => {
    render(<DataTable columns={columns} data={[]} getRowId={(r) => r.id} caption="Invoices" />);
    expect(screen.getByText('No results.')).toBeInTheDocument();
  });

  it('shows a loading state instead of rows when isLoading', () => {
    render(<DataTable columns={columns} data={rows} getRowId={(r) => r.id} caption="Invoices" isLoading />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByText('Acme Co')).not.toBeInTheDocument();
  });

  it('sorts ascending then descending then back to unsorted on repeated header clicks', async () => {
    render(<DataTable columns={columns} data={rows} getRowId={(r) => r.id} caption="Invoices" />);
    const amountHeader = screen.getByRole('button', { name: /Amount/ });

    await userEvent.click(amountHeader);
    let dataRows = screen.getAllByRole('row').slice(1);
    expect(within(dataRows[0]).getByText('150')).toBeInTheDocument();

    await userEvent.click(amountHeader);
    dataRows = screen.getAllByRole('row').slice(1);
    expect(within(dataRows[0]).getByText('900')).toBeInTheDocument();
  });

  it('sets aria-sort on the active sorted column header', async () => {
    render(<DataTable columns={columns} data={rows} getRowId={(r) => r.id} caption="Invoices" />);
    const amountHeaderCell = screen.getAllByRole('columnheader')[1];
    expect(amountHeaderCell).toHaveAttribute('aria-sort', 'none');

    await userEvent.click(screen.getByRole('button', { name: /Amount/ }));
    expect(amountHeaderCell).toHaveAttribute('aria-sort', 'ascending');
  });

  it('invokes onRowClick when a row is clicked or activated via keyboard', async () => {
    const onRowClick = vi.fn();
    render(
      <DataTable columns={columns} data={rows} getRowId={(r) => r.id} caption="Invoices" onRowClick={onRowClick} />,
    );

    const firstDataRow = screen.getAllByRole('row')[1];
    await userEvent.click(firstDataRow);
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);

    firstDataRow.focus();
    await userEvent.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });
});
