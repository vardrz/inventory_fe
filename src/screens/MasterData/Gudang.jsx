import React, { useState, useEffect } from 'react';
import MainLayout from '../../components/Layout/MainLayout';
import { gudangAPI } from '../../api/gudang';
import { handleApiError, showSuccess } from '../../utils/errorHandler';
import DataTable from '../../components/Common/DataTable';
import Pagination from '../../components/Common/Pagination';
import Modal from '../../components/Common/Modal';
import Button from '../../components/Common/Button';
import Input from '../../components/Common/Input';

const Gudang = () => {
    const [gudangList, setGudangList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        desc: '',
    });

    const itemsPerPage = 10;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const loadGudang = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                order: 'name ASC',
            };

            const response = await gudangAPI.search(params);
            if (response.success) {
                setGudangList(response.data);
                setTotalItems(response.count);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadGudang();
    }, [currentPage]);

    const handleOpenModal = (data = null) => {
        if (data) {
            setEditMode(true);
            setSelectedId(data.ID);
            setFormData({
                code: data.code,
                name: data.name,
                desc: data.desc || '',
            });
        } else {
            setEditMode(false);
            setSelectedId(null);
            setFormData({
                code: '',
                name: '',
                desc: '',
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({
            code: '',
            name: '',
            desc: '',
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
                response = await gudangAPI.update(selectedId, formData);
            } else {
                response = await gudangAPI.create(formData);
            }

            if (response.success) {
                showSuccess(editMode ? 'Gudang berhasil diupdate' : 'Gudang berhasil ditambahkan');
                handleCloseModal();
                loadGudang();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (data) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus gudang "${data.name}"?`)) {
            setLoading(true);
            try {
                const response = await gudangAPI.deleteById(data.ID);
                if (response.success) {
                    showSuccess('Gudang berhasil dihapus');
                    loadGudang();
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
        { header: 'Deskripsi', accessor: 'desc' },
    ];

    return (
        <MainLayout>
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Gudang</h1>
                        <p className="mt-1 text-gray-600">Kelola data gudang</p>
                    </div>
                    <Button variant="primary" onClick={() => handleOpenModal()}>
                        Tambah Gudang
                    </Button>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-lg shadow">
                    <DataTable
                        columns={columns}
                        data={gudangList}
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
                    title={editMode ? 'Edit Gudang' : 'Tambah Gudang'}
                >
                    <form onSubmit={handleSubmit}>
                        <Input
                            label="Kode"
                            type="text"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            placeholder="Masukkan kode gudang"
                            required
                        />

                        <Input
                            label="Nama"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Masukkan nama gudang"
                            required
                        />

                        <Input
                            label="Deskripsi"
                            type="text"
                            name="desc"
                            value={formData.desc}
                            onChange={handleChange}
                            placeholder="Masukkan deskripsi (opsional)"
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

export default Gudang;
