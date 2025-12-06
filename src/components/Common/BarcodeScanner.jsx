import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const BarcodeScanner = ({ onScanSuccess, onScanFailure }) => {
    const scannerRef = useRef(null);

    useEffect(() => {
        // Initialize scanner
        const scanner = new Html5QrcodeScanner(
            "reader",
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            },
            /* verbose= */ false
        );

        scanner.render(
            (decodedText, decodedResult) => {
                // Clear scanner after success to stop scanning
                scanner.clear();
                onScanSuccess(decodedText, decodedResult);
            },
            (error) => {
                if (onScanFailure) {
                    onScanFailure(error);
                }
            }
        );

        // Cleanup
        return () => {
            scanner.clear().catch(error => {
                console.error("Failed to clear html5-qrcode scanner. ", error);
            });
        };
    }, []);

    return (
        <div className="w-full max-w-md mx-auto">
            <div id="reader" className="w-full"></div>
            <p className="text-center text-sm text-gray-500 mt-2">
                Arahkan kamera ke QR Code atau Barcode
            </p>
        </div>
    );
};

export default BarcodeScanner;
