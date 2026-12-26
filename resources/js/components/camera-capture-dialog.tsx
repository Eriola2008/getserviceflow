import { Camera, RotateCcw, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    onCapture: (file: File) => void;
    busy?: boolean;
};

/**
 * Real camera capture (retour terrain, 2026-12-26 — replaces the `<input type="file"
 * capture="environment">` trick): that attribute is a hint Chrome/Safari on Android/iOS honor by
 * skipping straight to the camera app, but desktop browsers (Firefox included) ignore it
 * entirely and fall back to a plain file picker — exactly the gallery/file access this flow must
 * never offer. `getUserMedia` + a live `<video>` preview works identically on phone and desktop,
 * and — critically — never falls back to a file picker if the camera is denied or absent; it
 * shows an error instead (see `cameraError` below), on purpose.
 *
 * Stays open across multiple shots (one employee "session"): capture -> review (retake or keep)
 * -> back to the live feed for the next one, so taking 10 photos of a sofa never requires
 * reopening the camera from scratch. The stream is only requested once per dialog open and torn
 * down on close/unmount.
 */
export function CameraCaptureDialog({
    open,
    onOpenChange,
    title,
    onCapture,
    busy = false,
}: Props) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const capturedBlobRef = useRef<Blob | null>(null);
    const reviewUrlRef = useRef<string | null>(null);

    const [starting, setStarting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [reviewUrl, setReviewUrl] = useState<string | null>(null);

    function stopCamera() {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
    }

    function clearReview() {
        if (reviewUrlRef.current) {
            URL.revokeObjectURL(reviewUrlRef.current);
            reviewUrlRef.current = null;
        }
        capturedBlobRef.current = null;
        setReviewUrl(null);
    }

    async function startCamera() {
        setError(null);
        setStarting(true);

        if (
            typeof navigator === 'undefined' ||
            !navigator.mediaDevices?.getUserMedia
        ) {
            setError(
                "La caméra n'est pas accessible sur cet appareil ou ce navigateur (connexion non sécurisée, ou aucune caméra détectée). La sélection de photos depuis la galerie n'est pas proposée à la place — réessayez avec la caméra depuis un autre appareil ou navigateur.",
            );
            setStarting(false);

            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } },
                audio: false,
            });

            streamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play().catch(() => {});
            }
        } catch {
            setError(
                "L'accès à la caméra a été refusé ou a échoué. Autorisez l'accès à la caméra pour ce site dans les paramètres de votre navigateur, puis réessayez — la galerie n'est pas proposée à la place.",
            );
        } finally {
            setStarting(false);
        }
    }

    useEffect(() => {
        if (open) {
            clearReview();
            void startCamera();
        } else {
            stopCamera();
            clearReview();
            setError(null);
        }

        return () => stopCamera();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    function capture() {
        const video = videoRef.current;

        if (!video || video.videoWidth === 0) {
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0);

        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    return;
                }

                capturedBlobRef.current = blob;
                reviewUrlRef.current = URL.createObjectURL(blob);
                setReviewUrl(reviewUrlRef.current);
            },
            'image/jpeg',
            0.92,
        );
    }

    function retake() {
        clearReview();
    }

    function confirm() {
        if (!capturedBlobRef.current) {
            return;
        }

        const file = new File(
            [capturedBlobRef.current],
            `photo-${Date.now()}.jpg`,
            { type: 'image/jpeg' },
        );

        onCapture(file);
        clearReview();
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>

                {error ? (
                    <p
                        className="text-sm text-destructive"
                        data-test="camera-error"
                    >
                        {error}
                    </p>
                ) : reviewUrl ? (
                    <div className="space-y-3">
                        <img
                            src={reviewUrl}
                            alt=""
                            className="aspect-video w-full rounded-md object-cover"
                        />
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="flex-1"
                                disabled={busy}
                                onClick={retake}
                                data-test="camera-retake"
                            >
                                <RotateCcw />
                                Retake
                            </Button>
                            <Button
                                type="button"
                                className="flex-1"
                                disabled={busy}
                                onClick={confirm}
                                data-test="camera-confirm"
                            >
                                {busy ? <Spinner /> : <Check />}
                                Use this photo
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <video
                            ref={videoRef}
                            playsInline
                            muted
                            className="aspect-video w-full rounded-md bg-black object-cover"
                        />
                        <Button
                            type="button"
                            size="lg"
                            className="w-full"
                            disabled={starting}
                            onClick={capture}
                            data-test="camera-capture"
                        >
                            {starting ? <Spinner /> : <Camera />}
                            Capture
                        </Button>
                    </div>
                )}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => onOpenChange(false)}
                    >
                        Done
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
