import React, { useState, useEffect } from 'react';
import MainLayout from '../../components/Layout/MainLayout';
import { transactionAPI } from '../../api/transaction';
import { handleApiError } from '../../utils/errorHandler';
import { TRANSACTION_TYPE_LABELS } from '../../utils/constants';
import DataTable from '../../components/Common/DataTable';
import Pagination from '../../components/Common/Pagination';
import { formatDateTime } from '../../utils/dateUtils';
import { toRupiah } from '../../utils/numberUtils';
import moment from 'moment';
import Button from '../../components/Common/Button';

const Dashboard = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [filters, setFilters] = useState({
        type: '',
        datetime_from: '',
        datetime_to: '',
    });

    const itemsPerPage = 10;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const loadTransactions = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                order: 'datetime DESC',
                ...filters,
            };

            const response = await transactionAPI.search(params);
            if (response.success) {
                setTransactions(response.data);
                setTotalItems(response.count);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTransactions();
    }, [currentPage, filters]);

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value,
        });
        setCurrentPage(1);
    };

    const handleExport = async () => {
        try {
            const params = {
                ...filters,
            };

            // Format dates if they exist to match backend expectation if needed
            // Assuming backend handles the format from datetime-local or we format it here
            // If filters.datetime_from is "2023-10-27T10:00", we might want to ensure it's sent correctly.
            // But since loadTransactions sends it as is, we'll do the same.

            const response = await transactionAPI.export(params);

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Transactions_Dashboard_${moment().format('YYYY-MM-DD')}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            handleApiError(error);
        }
    };

    const columns = [
        {
            header: 'Transaction ID',
            accessor: 'transaction_id',
        },
        {
            header: 'Tanggal',
            accessor: 'datetime',
            render: (row) => formatDateTime(row.datetime),
        },
        {
            header: 'Tipe',
            accessor: 'type',
            render: (row) => (
                <span className={`px-2 py-1 rounded text-xs font-medium ${row.type === 'in' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                    {TRANSACTION_TYPE_LABELS[row.type]}
                </span>
            ),
        },
        {
            header: 'Barang',
            accessor: 'product_m_id',
            render: (row) => row.product?.name || '-',
        },
        {
            header: 'Kode',
            accessor: 'qr_code',
            render: (row) => row.product?.qr_code || '-',
        },
        {
            header: 'Gudang',
            accessor: 'gudang_m_id',
            render: (row) => row.product?.gudang?.name || '-',
        },
        {
            header: 'Qty',
            accessor: 'qty',
        },
        {
            header: 'Total',
            accessor: 'total',
            render: (row) => toRupiah(row.product?.price * row.qty) || '-',
        },
    ];

    return (
        <MainLayout>
            <div className="space-y-6">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Beranda</h1>
                    <p className="mt-1 text-gray-600">Ringkasan transaksi inventory</p>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Transaksi</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tipe
                            </label>
                            <select
                                name="type"
                                value={filters.type}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            >
                                <option value="">Semua</option>
                                <option value="in">Barang Masuk</option>
                                <option value="out">Barang Keluar</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Dari Tanggal
                            </label>
                            <input
                                type="datetime-local"
                                name="datetime_from"
                                value={filters.datetime_from}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Sampai Tanggal
                            </label>
                            <input
                                type="datetime-local"
                                name="datetime_to"
                                value={filters.datetime_to}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="bg-white rounded-lg shadow">
                    <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h2 className="text-lg font-semibold text-gray-900">Daftar Barang Masuk/Keluar</h2>
                        <Button
                            variant="primary"
                            onClick={handleExport}
                            className="bg-emerald-500 text-white"
                        >
                            Export Excel
                        </Button>
                    </div>
                    <DataTable
                        columns={columns}
                        data={transactions}
                        loading={loading}
                    />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        onPageChange={setCurrentPage}
                        itemsPerPage={itemsPerPage}
                    />
                </div>
            </div>
        </MainLayout>
    );
};

export default Dashboard;
