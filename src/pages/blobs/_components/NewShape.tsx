import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import ShapePreview from './ShapePreview.tsx';
import { generateBlob, uploadDisabled } from '../../../utils';
import { postJson } from '../../../lib/api-client';
import type { BlobProps } from '../../../types.ts';

interface Props {
    setLastMutationTime?: Dispatch<SetStateAction<number>>;
}

export default function NewShape(props: Props) {
    const { setLastMutationTime } = props;
    const [blobData, setBlobData] = useState<BlobProps>();
    const [wasUploaded, setWasUploaded] = useState<boolean>(false);

    const randomizeBlob = () => {
        setBlobData(generateBlob());
        setWasUploaded(false);
    };

    const uploadBlob = async () => {
        const data = await postJson<{ message?: string }>('/api/blobs', blobData.parameters);
        if (data.message) {
            console.log(data.message);
        }
        setWasUploaded(true);
        setLastMutationTime(Date.now());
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
