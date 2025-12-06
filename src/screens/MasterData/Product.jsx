import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Barcode from 'react-barcode';
import MainLayout from '../../components/Layout/MainLayout';
import { productAPI } from '../../api/product';
import { jenisAPI } from '../../api/jenis';
import { satuanAPI } from '../../api/satuan';
import { gudangAPI } from '../../api/gudang';
import { supplierAPI } from '../../api/supplier';
import { handleApiError, showSuccess } from '../../utils/errorHandler';
import DataTable from '../../components/Common/DataTable';
import Pagination from '../../components/Common/Pagination';
import Modal from '../../components/Common/Modal';
import Button from '../../components/Common/Button';
import Input from '../../components/Common/Input';
import SearchableSelect from '../../components/Common/SearchableSelect';

const Product = () => {
    const [productList, setProductList] = useState([]);
    const [jenisList, setJenisList] = useState([]);
    const [satuanList, setSatuanList] = useState([]);
    const [gudangList, setGudangList] = useState([]);
    const [supplierList, setSupplierList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [showQRCode, setShowQRCode] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // Sub-modal states
    const [isJenisModalOpen, setIsJenisModalOpen] = useState(false);
    const [isSatuanModalOpen, setIsSatuanModalOpen] = useState(false);
    const [jenisFormData, setJenisFormData] = useState({ name: '', desc: '' });
    const [satuanFormData, setSatuanFormData] = useState({ name: '' });

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        price: '',
        stock: 0,
        qr_code: '',
        jenis_m_id: null,
        satuan_m_id: null,
        gudang_m_id: null,
        supplier_m_id: null,
    });

    const itemsPerPage = 10;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const loadProduct = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: itemsPerPage,
                order: 'name ASC',
            };

            const response = await productAPI.search(params);
            if (response.success) {
                setProductList(response.data);
                setTotalItems(response.count);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const loadMasterData = async () => {
        try {
            const [jenisRes, satuanRes, gudangRes, supplierRes] = await Promise.all([
                jenisAPI.getAll(),
                satuanAPI.getAll(),
                gudangAPI.getAll(),
                supplierAPI.getAll(),
            ]);

            if (jenisRes.success) {
                setJenisList(jenisRes.data.map(item => ({
                    value: item.ID,
                    label: item.name,
                })));
            }

            if (satuanRes.success) {
                setSatuanList(satuanRes.data.map(item => ({
                    value: item.ID,
                    label: item.name,
                })));
            }

            if (gudangRes.success) {
                setGudangList(gudangRes.data.map(item => ({
                    value: item.ID,
                    label: item.name,
                })));
            }

            if (supplierRes.success) {
                setSupplierList(supplierRes.data.map(item => ({
                    value: item.ID,
                    label: item.name,
                })));
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    useEffect(() => {
        loadProduct();
        loadMasterData();
    }, [currentPage]);

    const handleOpenModal = (data = null) => {
        if (data) {
            setEditMode(true);
            setSelectedId(data.ID);
            setFormData({
                code: data.code,
                name: data.name,
                price: data.price?.toLocaleString('id-ID') || '',
                stock: data.stock || 0,
                qr_code: data.qr_code,
                jenis_m_id: data.jenis_m_id ? { value: data.jenis_m_id, label: data.jenis?.name } : null,
                satuan_m_id: data.satuan_m_id ? { value: data.satuan_m_id, label: data.satuan?.name } : null,
                gudang_m_id: data.gudang_m_id ? { value: data.gudang_m_id, label: data.gudang?.name } : null,
                supplier_m_id: data.supplier_m_id ? { value: data.supplier_m_id, label: data.supplier?.name } : null,
            });
            // Set existing image preview if available
            if (data.image) {
                setImagePreview(`${import.meta.env.VITE_API_BASE_URL}/public/images/products/${data.image}`);
            } else {
                setImagePreview(null);
            }
            setImageFile(null);
        } else {
            setEditMode(false);
            setSelectedId(null);
            setFormData({
                code: '',
                name: '',
                price: '',
                stock: 0,
                qr_code: '',
                jenis_m_id: null,
                satuan_m_id: null,
                gudang_m_id: null,
                supplier_m_id: null,
            });
            setImageFile(null);
            setImagePreview(null);
        }
        setShowQRCode(false);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setShowQRCode(false);
        setImageFile(null);
        setImagePreview(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Auto-fill QR code when code changes
        if (name === 'code') {
            setFormData({
                ...formData,
                code: value,
                qr_code: value,
            });
        } else if (name === 'price') {
            // Format price with thousand separator
            const numericValue = value.replace(/\D/g, '');
            const formattedValue = numericValue ? parseInt(numericValue).toLocaleString('id-ID') : '';
            setFormData({
                ...formData,
                price: formattedValue,
            });
        } else {
            setFormData({
                ...formData,
                [name]: value,
            });
        }
    };

    const handleSelectChange = (name, value) => {
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                handleApiError({ message: 'File harus berupa gambar' });
                return;
            }
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                handleApiError({ message: 'Ukuran file maksimal 5MB' });
                return;
            }
            setImageFile(file);
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
    };

    const downloadQRCode = () => {
        const svg = document.querySelector('#qr-code-svg');
        if (!svg) return;

        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        canvas.width = 200;
        canvas.height = 200;

        img.onload = () => {
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);

            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `QR-${formData.code || 'code'}.png`;
                a.click();
                URL.revokeObjectURL(url);
            });
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    };

    const downloadBarcode = () => {
        const canvas = document.querySelector('#barcode-container canvas');
        if (!canvas) return;

        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Barcode-${formData.code || 'code'}.png`;
            a.click();
            URL.revokeObjectURL(url);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Convert formatted price to number
            const priceValue = formData.price.replace(/\./g, '');

            // Use FormData if image is uploaded, otherwise use JSON
            let payload;
            if (imageFile) {
                payload = new FormData();
                payload.append('code', formData.code);
                payload.append('name', formData.name);
                payload.append('price', priceValue);
                payload.append('stock', formData.stock);
                payload.append('qr_code', formData.qr_code);
                payload.append('jenis_m_id', formData.jenis_m_id?.value);
                payload.append('satuan_m_id', formData.satuan_m_id?.value);
                payload.append('gudang_m_id', formData.gudang_m_id?.value);
                if (formData.supplier_m_id?.value) {
                    payload.append('supplier_m_id', formData.supplier_m_id.value);
                }
                payload.append('image', imageFile);
            } else {
                payload = {
                    code: formData.code,
                    name: formData.name,
                    price: parseFloat(priceValue),
                    stock: parseInt(formData.stock),
                    qr_code: formData.qr_code,
                    jenis_m_id: formData.jenis_m_id?.value,
                    satuan_m_id: formData.satuan_m_id?.value,
                    gudang_m_id: formData.gudang_m_id?.value,
                    supplier_m_id: formData.supplier_m_id?.value || null,
                };
            }

            let response;
            if (editMode) {
                response = await productAPI.update(selectedId, payload);
            } else {
                response = await productAPI.create(payload);
            }

            if (response.success) {
                showSuccess(editMode ? 'Barang berhasil diupdate' : 'Barang berhasil ditambahkan');
                handleCloseModal();
                loadProduct();
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (data) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus barang "${data.name}"?`)) {
            setLoading(true);
            try {
                const response = await productAPI.deleteById(data.ID);
                if (response.success) {
                    showSuccess('Barang berhasil dihapus');
                    loadProduct();
                }
            } catch (error) {
                handleApiError(error);
            } finally {
                setLoading(false);
            }
        }
    };

    // Jenis sub-modal handlers
    const handleCreateJenis = async (e) => {
        e.preventDefault();
        try {
            const response = await jenisAPI.create(jenisFormData);
            if (response.success) {
                showSuccess('Jenis berhasil ditambahkan');
                setIsJenisModalOpen(false);
                setJenisFormData({ name: '', desc: '' });
                // Reload jenis list
                const jenisRes = await jenisAPI.getAll();
                if (jenisRes.success) {
                    const newJenisList = jenisRes.data.map(item => ({
                        value: item.ID,
                        label: item.name,
                    }));
                    setJenisList(newJenisList);
                    // Auto-select the newly created jenis
                    const newJenis = newJenisList.find(j => j.label === jenisFormData.name);
                    if (newJenis) {
                        setFormData({ ...formData, jenis_m_id: newJenis });
                    }
                }
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    // Satuan sub-modal handlers
    const handleCreateSatuan = async (e) => {
        e.preventDefault();
        try {
            const response = await satuanAPI.create(satuanFormData);
            if (response.success) {
                showSuccess('Satuan berhasil ditambahkan');
                setIsSatuanModalOpen(false);
                setSatuanFormData({ name: '' });
                // Reload satuan list
                const satuanRes = await satuanAPI.getAll();
                if (satuanRes.success) {
                    const newSatuanList = satuanRes.data.map(item => ({
                        value: item.ID,
                        label: item.name,
                    }));
                    setSatuanList(newSatuanList);
                    // Auto-select the newly created satuan
                    const newSatuan = newSatuanList.find(s => s.label === satuanFormData.name);
                    if (newSatuan) {
                        setFormData({ ...formData, satuan_m_id: newSatuan });
                    }
                }
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    const columns = [
        { header: 'Kode', accessor: 'code' },
        { header: 'Nama', accessor: 'name' },
        {
            header: 'Harga',
            accessor: 'price',
            render: (row) => `Rp ${row.price?.toLocaleString('id-ID')}`,
        },
        { header: 'Stock', accessor: 'stock' },
        {
            header: 'Jenis',
            accessor: 'jenis',
            render: (row) => row.jenis?.name || '-',
        },
        {
            header: 'Gudang',
            accessor: 'gudang',
            render: (row) => row.gudang?.name || '-',
        },
    ];

    return (
        <MainLayout>
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Barang</h1>
                        <p className="mt-1 text-gray-600">Kelola data barang</p>
                    </div>
                    <Button variant="primary" onClick={() => handleOpenModal()}>
                        Tambah Barang
                    </Button>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-lg shadow">
                    <DataTable
                        columns={columns}
                        data={productList}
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
                    title={editMode ? 'Edit Barang' : 'Tambah Barang'}
                    size="lg"
                >
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 gap-y-1">
                            <Input
                                label="Kode"
                                type="text"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                placeholder="Masukkan kode barang"
                                required
                            />

                            <Input
                                label="Nama"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Masukkan nama barang"
                                required
                            />

                            <Input
                                label="Harga"
                                type="text"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="Masukkan harga (contoh: 1.000.000)"
                                required
                            />

                            <Input
                                label="Stok Awal"
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="Masukkan stok awal (default 0)"
                                min="0"
                            />

                            {/* Jenis with Add Button */}
                            <div>
                                <SearchableSelect
                                    label="Jenis"
                                    name="jenis_m_id"
                                    value={formData.jenis_m_id}
                                    onChange={(value) => handleSelectChange('jenis_m_id', value)}
                                    options={jenisList}
                                    placeholder="Pilih jenis barang"
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setIsJenisModalOpen(true)}
                                    className="mb-2 w-full text-sm"
                                >
                                    + Tambah Jenis Baru
                                </Button>
                            </div>

                            {/* Satuan with Add Button */}
                            <div>
                                <SearchableSelect
                                    label="Satuan"
                                    name="satuan_m_id"
                                    value={formData.satuan_m_id}
                                    onChange={(value) => handleSelectChange('satuan_m_id', value)}
                                    options={satuanList}
                                    placeholder="Pilih satuan"
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setIsSatuanModalOpen(true)}
                                    className="mb-2 w-full text-sm"
                                >
                                    + Tambah Satuan Baru
                                </Button>
                            </div>

                            <SearchableSelect
                                label="Gudang"
                                name="gudang_m_id"
                                value={formData.gudang_m_id}
                                onChange={(value) => handleSelectChange('gudang_m_id', value)}
                                options={gudangList}
                                placeholder="Pilih gudang"
                                required
                            />

                            <SearchableSelect
                                label="Supplier"
                                name="supplier_m_id"
                                value={formData.supplier_m_id}
                                onChange={(value) => handleSelectChange('supplier_m_id', value)}
                                options={supplierList}
                                placeholder="Pilih supplier (opsional)"
                            />

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Foto Barang <span className="text-gray-400 text-xs">(Opsional, max 5MB)</span>
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer border border-blue-500 rounded-lg"
                                />
                            </div>

                            <div>
                                {/* <Input
                                    label="QR Code"
                                    type="text"
                                    name="qr_code"
                                    value={formData.qr_code}
                                    onChange={handleChange}
                                    placeholder="Auto dari kode barang"
                                    required
                                    disabled
                                /> */}
                                <span className='text-sm font-semibold text-gray-700'>QR Code & Barcode</span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowQRCode(!showQRCode)}
                                    className="w-full text-sm py-2 mt-1"
                                >
                                    {showQRCode ? 'Sembunyikan QR & Barcode' : 'Tampilkan QR & Barcode'}
                                </Button>
                            </div>
                        </div>

                        {/* Image Upload */}
                        <div className="mt-1">
                            {/* Image Preview */}
                            {imagePreview && (
                                <div className="mt-4 relative inline-block">
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="h-40 w-auto rounded-lg border-2 border-gray-200 object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* QR Code & Barcode Display */}
                        {showQRCode && formData.qr_code && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* QR Code */}
                                    <div className="flex flex-col items-center">
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">QR Code:</h3>
                                        <div className="bg-white p-4 rounded-lg shadow-sm">
                                            <QRCodeSVG id="qr-code-svg" value={formData.qr_code} size={180} level="H" />
                                        </div>
                                        <p className="mt-2 text-xs text-gray-500">Value: {formData.qr_code}</p>
                                        <Button
                                            type="button"
                                            variant="primary"
                                            onClick={downloadQRCode}
                                            className="mt-3 text-sm"
                                        >
                                            Download QR Code
                                        </Button>
                                    </div>

                                    {/* Barcode */}
                                    <div className="flex flex-col items-center">
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">Barcode:</h3>
                                        <div id="barcode-container" className="bg-white p-4 rounded-lg shadow-sm">
                                            <Barcode
                                                value={formData.qr_code}
                                                width={1.5}
                                                height={80}
                                                fontSize={14}
                                                displayValue={true}
                                                renderer="canvas"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="primary"
                                            onClick={downloadBarcode}
                                            className="mt-3 text-sm"
                                        >
                                            Download Barcode
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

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

                {/* Jenis Sub-Modal */}
                <Modal
                    isOpen={isJenisModalOpen}
                    onClose={() => setIsJenisModalOpen(false)}
                    title="Tambah Jenis Baru"
                    size="sm"
                >
                    <form onSubmit={handleCreateJenis}>
                        <Input
                            label="Nama Jenis"
                            type="text"
                            name="name"
                            value={jenisFormData.name}
                            onChange={(e) => setJenisFormData({ ...jenisFormData, name: e.target.value })}
                            placeholder="Masukkan nama jenis"
                            required
                        />
                        <Input
                            label="Deskripsi"
                            type="text"
                            name="desc"
                            value={jenisFormData.desc}
                            onChange={(e) => setJenisFormData({ ...jenisFormData, desc: e.target.value })}
                            placeholder="Masukkan deskripsi (opsional)"
                        />
                        <div className="flex justify-end gap-2 mt-6">
                            <Button variant="secondary" onClick={() => setIsJenisModalOpen(false)} type="button">
                                Batal
                            </Button>
                            <Button variant="primary" type="submit">
                                Simpan
                            </Button>
                        </div>
                    </form>
                </Modal>

                {/* Satuan Sub-Modal */}
                <Modal
                    isOpen={isSatuanModalOpen}
                    onClose={() => setIsSatuanModalOpen(false)}
                    title="Tambah Satuan Baru"
                    size="sm"
                >
                    <form onSubmit={handleCreateSatuan}>
                        <Input
                            label="Nama Satuan"
                            type="text"
                            name="name"
                            value={satuanFormData.name}
                            onChange={(e) => setSatuanFormData({ name: e.target.value })}
                            placeholder="Masukkan nama satuan (contoh: pcs, unit, box)"
                            required
                        />
                        <div className="flex justify-end gap-2 mt-6">
                            <Button variant="secondary" onClick={() => setIsSatuanModalOpen(false)} type="button">
                                Batal
                            </Button>
                            <Button variant="primary" type="submit">
                                Simpan
                            </Button>
                        </div>
                    </form>
                </Modal>
            </div>
        </MainLayout>
    );
};

export default Product;
