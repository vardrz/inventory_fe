import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    HomeIcon,
    CubeIcon,
    BuildingStorefrontIcon,
    TruckIcon,
    ShoppingBagIcon,
    ArrowRightOnRectangleIcon,
    ChevronDownIcon,
    ChevronUpIcon
} from '@heroicons/react/24/outline';
import useAuthStore from '../../store/authStore';

const Sidebar = ({ isOpen, onClose }) => {
    const [masterDataOpen, setMasterDataOpen] = useState(false);
    const navigate = useNavigate();
    const { logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        {
            name: 'Beranda',
            path: '/',
            icon: HomeIcon
        },
        {
            name: 'Master Data',
            icon: CubeIcon,
            submenu: [
                { name: 'Gudang', path: '/master-data/gudang', icon: BuildingStorefrontIcon },
                { name: 'Supplier', path: '/master-data/supplier', icon: TruckIcon },
                { name: 'Barang', path: '/master-data/barang', icon: ShoppingBagIcon },
            ]
        },
        {
            name: 'Barang Masuk/Keluar',
            path: '/transaksi',
            icon: ShoppingBagIcon
        },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col
                transform transition-transform duration-300 ease-in-out
                md:relative md:translate-x-0
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                {/* Logo/Brand */}
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-primary-600">Inventory</h1>
                        <p className="text-sm text-gray-500">Management System</p>
                    </div>
                    {/* Close button for mobile */}
                    <button
                        onClick={onClose}
                        className="md:hidden text-gray-500 hover:text-gray-700"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Navigation Menu */}
                <nav className="flex-1 overflow-y-auto p-4">
                    <ul className="space-y-2">
                        {menuItems.map((item, index) => (
                            <li key={index}>
                                {item.submenu ? (
                                    // Menu with submenu
                                    <div>
                                        <button
                                            onClick={() => setMasterDataOpen(!masterDataOpen)}
                                            className="flex items-center justify-between w-full px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                        >
                                            <div className="flex items-center">
                                                <item.icon className="h-5 w-5 mr-3" />
                                                <span>{item.name}</span>
                                            </div>
                                            {masterDataOpen ? (
                                                <ChevronUpIcon className="h-4 w-4" />
                                            ) : (
                                                <ChevronDownIcon className="h-4 w-4" />
                                            )}
                                        </button>
                                        {masterDataOpen && (
                                            <ul className="mt-2 ml-4 space-y-1">
                                                {item.submenu.map((subItem, subIndex) => (
                                                    <li key={subIndex}>
                                                        <NavLink
                                                            to={subItem.path}
                                                            className={({ isActive }) =>
                                                                `flex items-center px-4 py-2 text-sm rounded-lg transition-colors ${isActive
                                                                    ? 'bg-primary-50 text-primary-700 font-medium'
                                                                    : 'text-gray-600 hover:bg-gray-100'
                                                                }`
                                                            }
                                                        >
                                                            <subItem.icon className="h-4 w-4 mr-3" />
                                                            {subItem.name}
                                                        </NavLink>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                ) : (
                                    // Regular menu item
                                    <NavLink
                                        to={item.path}
                                        className={({ isActive }) =>
                                            `flex items-center px-4 py-3 rounded-lg transition-colors ${isActive
                                                ? 'bg-primary-50 text-primary-700 font-medium'
                                                : 'text-gray-700 hover:bg-gray-100'
                                            }`
                                        }
                                    >
                                        <item.icon className="h-5 w-5 mr-3" />
                                        {item.name}
                                    </NavLink>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Logout Button */}
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
                        Logout
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
