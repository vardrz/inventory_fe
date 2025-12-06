import React, { useState, useEffect, useRef } from 'react';
import { useDebounce } from 'use-debounce';
import MainLayout from '../../components/Layout/MainLayout';
import { transactionAPI } from '../../api/transaction';
import { productAPI } from '../../api/product';
import { handleApiError, showSuccess, showWarning } from '../../utils/errorHandler';
import { formatDateTime } from '../../utils/dateUtils';
import { toRupiah } from '../../utils/numberUtils';
import { TRANSACTION_TYPE_LABELS } from '../../utils/constants';
import DataTable from '../../components/Common/DataTable';
import Pagination from '../../components/Common/Pagination';
import Modal from '../../components/Common/Modal';
import Button from '../../components/Common/Button';
import Input from '../../components/Common/Input';
import BarcodeScanner from '../../components/Common/BarcodeScanner';
import moment from 'moment';

const Transaction = () => {
    const [transactionList, setTransactionList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isScannerOpen, setIsScannerOpen] = useState(false);

    // Transaction type state
    const [transactionType, setTransactionType] = useState('in'); // 'in' or 'out'

    // QR Code search
    const [qrCodeInput, setQrCodeInput] = useState('');
    const [searchingProduct, setSearchingProduct] = useState(false);

    // Selected product for transaction
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [qty, setQty] = useState(1);
    const [isEditingQty, setIsEditingQty] = useState(false);

    // Auto-save timer
    const [countdown, setCountdown] = useState(5);
    const [timerActive, setTimerActive] = useState(false);
    const timerRef = useRef(null);
    const qrInputRef = useRef(null);

    const itemsPerPage = 20;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const loadTransactions = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                order: 'datetime DESC',
                datetime_from: moment().startOf('day').format('YYYY-MM-DD HH:mm:ssZ'),
                datetime_to: moment().endOf('day').format('YYYY-MM-DD HH:mm:ssZ'),
            };

            const response = await transactionAPI.search(params);
            if (response.success) {
                setTransactionList(response.data);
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
    }, [currentPage]);

    // Search product by QR code
    const searchProductByQR = async (qrCode) => {
        if (!qrCode || qrCode.trim() === '') return;

        setSearchingProduct(true);
        try {
            // Use backend's qr_code filter
            const response = await productAPI.search({
                page: 1,
                limit: 1,
                order: 'id ASC',
                qr_code: qrCode,
            });

            if (response.success && response.data && response.data.length > 0) {
                const product = response.data[0];
                setSelectedProduct(product);
                setQty(1);
                setIsEditingQty(false);
                setIsModalOpen(true);
                setCountdown(5);
                setTimerActive(true);
            } else {
                showWarning('Produk tidak ditemukan');
                setQrCodeInput('');
            }
        } catch (error) {
            handleApiError(error);
            setQrCodeInput('');
        } finally {
            setSearchingProduct(false);
        }
    };

    // Debounce the QR code input
    const [debouncedQrCode] = useDebounce(qrCodeInput, 1000);

    // Trigger search when debounced value changes
    useEffect(() => {
        if (debouncedQrCode && debouncedQrCode.trim()) {
            searchProductByQR(debouncedQrCode.trim());
        }
    }, [debouncedQrCode]);

    const handleQRCodeChange = (e) => {
        setQrCodeInput(e.target.value);
    };

    // Timer countdown effect
    useEffect(() => {
        if (timerActive && countdown > 0) {
            timerRef.current = setTimeout(() => {
                setCountdown(countdown - 1);
            }, 1000);
        } else if (timerActive && countdown === 0) {
            // Auto-save
            handleSubmit();
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [timerActive, countdown]);

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedProduct(null);
        setQty(1);
        setIsEditingQty(false);
        setTimerActive(false);
        setCountdown(5);
        setQrCodeInput('');
        // Focus back to QR input
        setTimeout(() => {
            if (qrInputRef.current) {
                qrInputRef.current.focus();
            }
        }, 100);
    };

    const handleEditQty = () => {
        setIsEditingQty(true);
        setTimerActive(false);
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
    };

    const handleSubmit = async () => {
        if (!selectedProduct) return;

        setLoading(true);
        setTimerActive(false);

        try {
            // Generate transaction_id: TRX-IN-timestamp or TRX-OUT-timestamp
            const timestamp = Date.now();
            const transactionId = `TRX-${transactionType.toUpperCase()}-${timestamp}`;

            const payload = {
                transaction_id: transactionId,
                type: transactionType,
                datetime: new Date().toISOString(),
                product_m_id: selectedProduct.ID,
                qty: parseInt(qty),
            };

            const response = await transactionAPI.create(payload);

            if (response.success) {
                showSuccess(`Transaksi ${TRANSACTION_TYPE_LABELS[transactionType]} berhasil`);
                handleCloseModal();
                loadTransactions();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const params = {
                datetime_from: moment().startOf('day').format('YYYY-MM-DD HH:mm:ssZ'),
                datetime_to: moment().endOf('day').format('YYYY-MM-DD HH:mm:ssZ'),
            };

            const response = await transactionAPI.export(params);

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Transactions_${moment().format('YYYY-MM-DD')}.xlsx`);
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
                    <h1 className="text-3xl font-bold text-gray-900">Barang Masuk/Keluar</h1>
                    <p className="mt-1 text-gray-600">Scan QR/Barcode untuk transaksi</p>
                </div>

                {/* Transaction Type Buttons */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="space-y-4">
                        <div className="flex flex-col md:flex-row gap-4">
                            <Button
                                variant={transactionType === 'in' ? 'primary' : 'outline'}
                                onClick={() => setTransactionType('in')}
                                className="flex-1 py-4 text-lg"
                            >
                                📦 Barang Masuk
                            </Button>
                            <Button
                                variant={transactionType === 'out' ? 'primary' : 'outline'}
                                onClick={() => setTransactionType('out')}
                                className="flex-1 py-4 text-lg"
                            >
                                📤 Barang Keluar
                            </Button>
                        </div>

                        {/* QR Code Input */}
                        <div className="relative">
                            <Input
                                ref={qrInputRef}
                                label="Scan QR Code / Barcode"
                                type="text"
                                name="qr_code"
                                value={qrCodeInput}
                                onChange={handleQRCodeChange}
                                placeholder="Scan atau ketik kode QR / Barcode"
                                className="text-lg"
                            />
                            {searchingProduct && (
                                <div className="absolute right-3 top-10">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                                </div>
                            )}
                        </div>

                        {/* Mobile Scan Button */}
                        <div className="md:hidden">
                            <Button
                                variant="secondary"
                                onClick={() => setIsScannerOpen(true)}
                                className="w-full flex justify-center items-center py-3"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
                                </svg>
                                Scan Kamera
                            </Button>
                        </div>

                        <div className="text-sm text-gray-500">
                            Tipe Transaksi: <span className="font-semibold text-gray-700">
                                {TRANSACTION_TYPE_LABELS[transactionType]}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="bg-white rounded-lg shadow">
                    <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h2 className="text-lg font-semibold text-gray-900">Data Hari Ini</h2>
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
                        data={transactionList}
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

                {/* Transaction Modal */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    title={`Konfirmasi ${TRANSACTION_TYPE_LABELS[transactionType]}`}
                >
                    {selectedProduct && (
                        <div className="space-y-4">
                            {/* Product Info */}
                            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                                <h3 className="font-semibold text-gray-900">{selectedProduct.name}</h3>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <span className="text-gray-500">Kode:</span>
                                        <span className="ml-2 font-medium">{selectedProduct.code}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Stock:</span>
                                        <span className="ml-2 font-medium">{selectedProduct.stock}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Harga:</span>
                                        <span className="ml-2 font-medium">
                                            Rp {selectedProduct.price?.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Gudang:</span>
                                        <span className="ml-2 font-medium">{selectedProduct.gudang?.name || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Quantity Input */}
                            <Input
                                label="Jumlah"
                                type="number"
                                name="qty"
                                value={qty}
                                onChange={(e) => setQty(e.target.value)}
                                min="1"
                                disabled={!isEditingQty}
                                required
                            />

                            {/* Timer Display */}
                            {timerActive && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                                    <p className="text-sm text-blue-800">
                                        Menyimpan otomatis dalam <span className="font-bold text-xl">{countdown}</span> detik
                                    </p>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-2 mt-6">
                                <Button variant="secondary" onClick={handleCloseModal} type="button" className="flex-1">
                                    Batal
                                </Button>
                                {!isEditingQty ? (
                                    <Button variant="outline" onClick={handleEditQty} type="button" className="flex-1">
                                        Edit Qty
                                    </Button>
                                ) : (
                                    <Button variant="primary" onClick={handleSubmit} loading={loading} className="flex-1">
                                        Simpan
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </Modal>

                {/* Scanner Modal */}
                <Modal
                    isOpen={isScannerOpen}
                    onClose={() => setIsScannerOpen(false)}
                    title="Scan QR Code / Barcode"
                >
                    <BarcodeScanner
                        onScanSuccess={(decodedText) => {
                            setQrCodeInput(decodedText);
                            setIsScannerOpen(false);
                            // Search will be triggered by useEffect on qrCodeInput change
                        }}
                        onScanFailure={(error) => {
                            // Optional: handle scan errors (usually ignored as they happen every frame)
                            // console.warn(error);
                        }}
                    />
                </Modal>
            </div>
        </MainLayout>
    );
};

export default Transaction;
