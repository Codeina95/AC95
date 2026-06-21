import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import ShapePreview from './ShapePreview.tsx';
import { generateBlob, uploadDisabled } from '../../../utils';
import type { BlobProps } from '../../../types.ts';

interface Props {
    setLastMutationTime?: Dispatch<SetStateAction<number>>;
}

export default function NewShape(props: Props) {
    const { setLastMutationTime } = props;
    const [blobData, setBlobData] = useState<BlobProps>();
    const [wasUploaded, setWasUploaded] = useState<boolean>(false);
    const [uploadError, setUploadError] = useState<string>(null);

    const randomizeBlob = () => {
        setBlobData(generateBlob());
        setWasUploaded(false);
        setUploadError(null);
    };

    const uploadBlob = async () => {
        setUploadError(null);
        try {
            const response = await fetch('/api/blobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(blobData.parameters)
            });
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.error || `Upload failed with status ${response.status}`);
            }
            const data = await response.json();
            if (data.message) {
                console.log(data.message);
            }
            setWasUploaded(true);
            setLastMutationTime(Date.now());
        } catch (err) {
            console.error('Failed to upload shape:', err);
            setUploadError(err instanceof Error ? err.message : 'Failed to upload shape. Please try again.');
        }
    };

    useEffect(() => {
        if (!blobData) {
            randomizeBlob();
        }
    }, [blobData]);

    return (
        <>
            <h2 className="mb-4 text-xl text-center sm:text-xl">New Random Shape</h2>
            <div className="w-full bg-white rounded-lg mb-6">
                <div className="min-h-14 p-4 border-b border-neutral-200 text-neutral-900 text-center">
                    {blobData && <span>{blobData.parameters?.name}</span>}
                </div>
                <div className="p-4 aspect-square text-primary">{blobData && <ShapePreview {...blobData} />}</div>
            </div>
            {uploadError && <p className="text-red-600 text-center mb-4">{uploadError}</p>}
            <div className="flex flex-wrap justify-center gap-4">
                <button className="btn btn-primary" onClick={randomizeBlob}>
                    Randomize
                </button>
                <button className="btn btn-primary" onClick={uploadBlob} disabled={uploadDisabled || wasUploaded || !blobData}>
                    Upload
                </button>
            </div>
        </>
    );
}
