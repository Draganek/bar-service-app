import React, { useState, useEffect } from 'react';
import { AdvancedImage } from '@cloudinary/react';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';

const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

export default function NotFound() {
    const [file, setFile] = useState(null);
    const [uploadedImage, setUploadedImage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');


    const handleFileChange = (event) => {
        setFile(event.target.files[0] || null);
        setUploadedImage(null);
        setError('');
    };

    const sendFile = async (event) => {
        event.preventDefault();
        setError('');

        if (!file) {
            setError('Wybierz zdjęcie przed wysłaniem.');
            return;
        }

        if (!file.type.startsWith('image/')) {
            setError('Wybrany plik nie jest zdjęciem.');
            return;
        }

        if (!cloudName || !uploadPreset) {
            setError('Brakuje konfiguracji Cloudinary. Uzupełnij zmienne REACT_APP_CLOUDINARY_*.');
            return;
        }

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', uploadPreset);

            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
                {
                    method: 'POST',
                    body: formData,
                }
            );
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error?.message || 'Cloudinary odrzuciło wysyłanie zdjęcia.');
            }

            if (!result.public_id) {
                throw new Error('Cloudinary nie zwróciło identyfikatora przesłanego zdjęcia.');
            }

            setUploadedImage(result.public_id);
        } catch (uploadError) {
            setError(uploadError.message || 'Nie udało się wysłać zdjęcia.');
        } finally {
            setIsUploading(false);
        }
    };

    const cld = cloudName ? new Cloudinary({ cloud: { cloudName } }) : null;
    const image = uploadedImage && cld
        ? cld
            .image(uploadedImage)
            .format('auto')
            .quality('auto')
            .resize(auto().gravity(autoGravity()).width(500).height(500))
        : null;
    console.log('Cloudinary instance:', image);
    return (
        <div>
            <h2>404</h2>
            <p>Nie znaleziono takiej strony.</p>
            <form onSubmit={sendFile}>
                <label htmlFor="fileInput">Wybierz zdjęcie:</label>
                <input
                    type="file"
                    id="fileInput"
                    accept="image/*"
                    onChange={handleFileChange}
                />
                <button type="submit" disabled={isUploading}>
                    {isUploading ? 'Wysyłanie...' : 'Wyślij'}
                </button>
            </form>
            {error && <p role="alert">{error}</p>}
            {image && (
                <div>
                    <p>Zdjęcie wysłane.</p>
                    <AdvancedImage cldImg={image} alt="Wysłane zdjęcie" />
                </div>
            )}
        </div>
    );
}
