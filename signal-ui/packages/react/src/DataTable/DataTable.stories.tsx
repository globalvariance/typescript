import type { Meta, StoryObj } from '@storybook/react';
import { DataTable } from './DataTable';
import type { DataTableColumn } from './DataTable';

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  issuedAt: string;
}

const sampleData: Invoice[] = [
  { id: 'inv-1001', customer: 'Acme Co', amount: 4500, status: 'paid', issuedAt: '2026-06-01' },
  { id: 'inv-1002', customer: 'Beta Industries', amount: 1200, status: 'pending', issuedAt: '2026-06-14' },
  { id: 'inv-1003', customer: 'Cogswell Cogs', amount: 9800, status: 'overdue', issuedAt: '2026-05-20' },
  { id: 'inv-1004', customer: 'Delta Dynamics', amount: 300, status: 'paid', issuedAt: '2026-06-18' },
];

const statusColors: Record<Invoice['status'], string> = {
  paid: '#16a34a',
  pending: '#f59e0b',
  overdue: '#dc2626',
};

const columns: DataTableColumn<Invoice>[] = [
  { key: 'id', header: 'Invoice', sortable: true },
  { key: 'customer', header: 'Customer', sortable: true },
  {
    key: 'amount',
    header: 'Amount',
    sortable: true,
    align: 'right',
    render: (row) => `$${row.amount.toLocaleString()}`,
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: (row) => (
      <span style={{ color: statusColors[row.status], fontWeight: 600, textTransform: 'capitalize' }}>
        {row.status}
      </span>
    ),
  },
  { key: 'issuedAt', header: 'Issued', sortable: true },
];

const meta: Meta<typeof DataTable<Invoice>> = {
  title: 'Primitives/DataTable',
  component: DataTable,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof DataTable<Invoice>>;

export const Default: Story = {
  args: {
    columns,
    data: sampleData,
    getRowId: (row) => row.id,
    caption: 'Recent invoices',
  },
};

export const Empty: Story = {
  args: {
    columns,
    data: [],
    getRowId: (row) => row.id,
    caption: 'Recent invoices',
  },
};

export const Loading: Story = {
  args: {
    columns,
    data: sampleData,
    getRowId: (row) => row.id,
    caption: 'Recent invoices',
    isLoading: true,
  },
};

export const Compact: Story = {
  args: {
    columns,
    data: sampleData,
    getRowId: (row) => row.id,
    caption: 'Recent invoices',
    density: 'compact',
  },
};
