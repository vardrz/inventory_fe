import React, { useState, useEffect } from 'react';
import MainLayout from '../../components/Layout/MainLayout';
import { supplierAPI } from '../../api/supplier';
import { handleApiError, showSuccess } from '../../utils/errorHandler';
import DataTable from '../../components/Common/DataTable';
import Pagination from '../../components/Common/Pagination';
import Modal from '../../components/Common/Modal';
import Button from '../../components/Common/Button';
import Input from '../../components/Common/Input';

const Supplier = () => {
    const [supplierList, setSupplierList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        address: '',
        phone: '',
        email: '',
    });

    const itemsPerPage = 10;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const loadSupplier = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                order: 'name ASC',
            };

            const response = await supplierAPI.search(params);
            if (response.success) {
                setSupplierList(response.data);
                setTotalItems(response.count);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSupplier();
    }, [currentPage]);

    const generateSupplierCode = async () => {
        try {
            // Get all suppliers to find the last code
            const response = await supplierAPI.getAll();
            if (response.success && response.data && response.data.length > 0) {
                // Find the last code with SP prefix
                const codes = response.data
                    .map(s => s.code)
                    .filter(code => code && code.startsWith('SP'))
                    .map(code => parseInt(code.replace('SP', '')))
                    .filter(num => !isNaN(num));

                if (codes.length > 0) {
                    const maxCode = Math.max(...codes);
                    const nextCode = `SP${String(maxCode + 1).padStart(4, '0')}`;
                    return nextCode;
                }
            }
            // Default if no supplier exists
            return 'SP0001';
        } catch (error) {
            console.error('Error generating code:', error);
            return 'SP0001';
        }
    };

    const handleOpenModal = async (data = null) => {
        if (data) {
            setEditMode(true);
            setSelectedId(data.ID);
            setFormData({
                code: data.code,
                name: data.name,
                address: data.address,
                phone: data.phone || '',
                email: data.email || '',
            });
        } else {
            setEditMode(false);
            setSelectedId(null);
            const newCode = await generateSupplierCode();
            setFormData({
                code: newCode,
                name: '',
                address: '',
                phone: '',
                email: '',
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({
            code: '',
            name: '',
            address: '',
            phone: '',
            email: '',
        });
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let response;
            if (editMode) {
                response = await supplierAPI.update(selectedId, formData);
            } else {
                response = await supplierAPI.create(formData);
            }

            if (response.success) {
                showSuccess(editMode ? 'Supplier berhasil diupdate' : 'Supplier berhasil ditambahkan');
                handleCloseModal();
                loadSupplier();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (data) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus supplier "${data.name}"?`)) {
            setLoading(true);
            try {
                const response = await supplierAPI.deleteById(data.ID);
                if (response.success) {
                    showSuccess('Supplier berhasil dihapus');
                    loadSupplier();
                }
            } catch (error) {
                handleApiError(error);
            } finally {
                setLoading(false);
            }
        }
    };

    const columns = [
        { header: 'Kode', accessor: 'code' },
        { header: 'Nama', accessor: 'name' },
        { header: 'Alamat', accessor: 'address' },
        { header: 'Telepon', accessor: 'phone' },
        { header: 'Email', accessor: 'email' },
    ];

    return (
        <MainLayout>
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Supplier</h1>
                        <p className="mt-1 text-gray-600">Kelola data supplier</p>
                    </div>
                    <Button variant="primary" onClick={() => handleOpenModal()}>
                        Tambah Supplier
                    </Button>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-lg shadow">
                    <DataTable
                        columns={columns}
                        data={supplierList}
                        loading={loading}
                        onEdit={handleOpenModal}
                        onDelete={handleDelete}
                    />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        onPageChange={setCurrentPage}
                        itemsPerPage={itemsPerPage}
                    />
                </div>

                {/* Create/Edit Modal */}
                <Modal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    title={editMode ? 'Edit Supplier' : 'Tambah Supplier'}
                >
                    <form onSubmit={handleSubmit}>
                        <Input
                            label="Kode"
                            type="text"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            placeholder="Auto-generated"
                            required
                        // disabled={!editMode}
                        />

                        <Input
                            label="Nama"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Masukkan nama supplier"
                            required
                        />

                        <Input
                            label="Alamat"
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Masukkan alamat"
                            required
                        />

                        <Input
                            label="Telepon"
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Masukkan nomor telepon (opsional)"
                        />

                        <Input
                            label="Email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Masukkan email (opsional)"
                        />

                        <div className="flex justify-end gap-2 mt-6">
                            <Button variant="secondary" onClick={handleCloseModal} type="button">
                                Batal
                            </Button>
                            <Button variant="primary" type="submit" loading={loading}>
                                {editMode ? 'Update' : 'Simpan'}
                            </Button>
                        </div>
                    </form>
                </Modal>
            </div>
        </MainLayout>
    );
};

export default Supplier;
