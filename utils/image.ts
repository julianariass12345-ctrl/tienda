interface ResizeOptions {
    maxWidth: number;
    maxHeight: number;
    mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
    quality?: number;
}

/**
 * Resizes and compresses an image file client-side.
 * @param {File} file - The image file to process.
 * @param {ResizeOptions} options - Configuration for resizing and compression.
 * @returns {Promise<string>} A promise that resolves with the base64 data URL of the optimized image.
 */
export const resizeAndCompressImage = (file: File, options: ResizeOptions): Promise<string> => {
    return new Promise((resolve, reject) => {
        const { maxWidth, maxHeight, mimeType = 'image/jpeg', quality = 0.8 } = options;

        // 1. Create a FileReader to read the file
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            if (!event.target?.result) {
                return reject(new Error("No se pudo leer el archivo."));
            }

            // 2. Create an Image object to get dimensions
            const img = new Image();
            img.src = event.target.result as string;
            img.onload = () => {
                // 3. Create a canvas to perform the resize
                const canvas = document.createElement('canvas');
                let { width, height } = img;

                // 4. Calculate new dimensions while maintaining aspect ratio
                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round(height * (maxWidth / width));
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round(width * (maxHeight / height));
                        height = maxHeight;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                // 5. Draw the image onto the canvas
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error("No se pudo obtener el contexto del canvas."));
                }
                ctx.drawImage(img, 0, 0, width, height);

                // 6. Export the canvas content to a new data URL
                const dataUrl = canvas.toDataURL(mimeType, quality);
                resolve(dataUrl);
            };
            img.onerror = (error) => {
                reject(error);
            };
        };
        reader.onerror = (error) => {
            reject(error);
        };
    });
};
