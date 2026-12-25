import { router } from '@inertiajs/react';
import { Camera, ShieldAlert, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { destroy, show, store } from '@/routes/appointments/photos';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { formatOrgDate, formatOrgTime } from '@/lib/datetime';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import type { AppointmentPhoto, AppointmentPhotoType } from '@/types';

type Props = {
    appointmentId: number;
    photos: AppointmentPhoto[];
    canUpload: boolean;
};

function formatSize(bytes: number): string {
    if (bytes < 1024 * 1024) {
        return `${Math.round(bytes / 1024)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Deux emplacements dédiés "Before"/"After" (retour terrain d'Abiola, Partie 4) : une seule
 * photo de chaque, obligatoires pour démarrer/terminer une mission (vérifié côté serveur dans
 * `StartAppointment`/`CompleteAppointment`, jamais contournable depuis ce composant). Le reste
 * des photos (dépôt générique, `photo_type = null`) garde l'affichage en grille existant
 * (Phase 7.1/8) en dessous.
 */
function BeforeAfterSlot({
    appointmentId,
    photoType,
    photo,
    canUpload,
    label,
}: {
    appointmentId: number;
    photoType: Exclude<AppointmentPhotoType, null>;
    photo: AppointmentPhoto | undefined;
    canUpload: boolean;
    label: string;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const timezone = useOrganizationTimezone();

    function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        setUploading(true);

        router.post(
            store(appointmentId),
            { photos: [file], photo_type: photoType },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setUploading(false);

                    if (inputRef.current) {
                        inputRef.current.value = '';
                    }
                },
            },
        );
    }

    return (
        <div className="space-y-2">
            <p className="text-sm font-medium">{label}</p>
            {photo ? (
                <div className="overflow-hidden rounded-md border">
                    <a
                        href={
                            show({
                                appointment: appointmentId,
                                photo: photo.id,
                            }).url
                        }
                        target="_blank"
                        rel="noreferrer"
                    >
                        <img
                            src={
                                show({
                                    appointment: appointmentId,
                                    photo: photo.id,
                                }).url
                            }
                            alt={label}
                            loading="lazy"
                            className="aspect-square w-full object-cover"
                        />
                    </a>
                    <div className="bg-muted px-2 py-1 text-xs text-muted-foreground">
                        {formatOrgDate(photo.created_at, timezone)} ·{' '}
                        {formatOrgTime(photo.created_at, timezone)}
                    </div>
                </div>
            ) : canUpload ? (
                <div>
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handleFileSelected}
                        disabled={uploading}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        className="aspect-square w-full flex-col gap-2"
                        disabled={uploading}
                        onClick={() => inputRef.current?.click()}
                        data-test={`capture-${photoType}-photo-${appointmentId}`}
                    >
                        {uploading ? (
                            <Spinner />
                        ) : (
                            <Camera className="size-6" />
                        )}
                        <span className="text-xs">Take photo</span>
                    </Button>
                </div>
            ) : (
                <div className="flex aspect-square w-full items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                    Not taken yet
                </div>
            )}
        </div>
    );
}

export function AppointmentPhotos({ appointmentId, photos, canUpload }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [pendingDelete, setPendingDelete] = useState<AppointmentPhoto | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const beforePhoto = photos.find((photo) => photo.photo_type === 'before');
    const afterPhoto = photos.find((photo) => photo.photo_type === 'after');
    const otherPhotos = photos.filter((photo) => photo.photo_type === null);

    function handleFilesSelected(event: React.ChangeEvent<HTMLInputElement>) {
        const files = event.target.files;

        if (!files || files.length === 0) {
            return;
        }

        setUploading(true);

        router.post(
            store(appointmentId),
            { photos: Array.from(files) },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setUploading(false);

                    if (inputRef.current) {
                        inputRef.current.value = '';
                    }
                },
            },
        );
    }

    function confirmDelete() {
        if (!pendingDelete) {
            return;
        }

        setDeleting(true);

        router.delete(
            destroy({ appointment: appointmentId, photo: pendingDelete.id }),
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleting(false);
                    setPendingDelete(null);
                },
            },
        );
    }

    return (
        <div className="space-y-6">
            {canUpload && (!beforePhoto || !afterPhoto) && (
                <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                    Photograph only the room you cleaned. Never photograph
                    bedrooms, people, or personal belongings.
                </p>
            )}

            <div className="grid grid-cols-2 gap-4 sm:max-w-md">
                <BeforeAfterSlot
                    appointmentId={appointmentId}
                    photoType="before"
                    photo={beforePhoto}
                    canUpload={canUpload}
                    label="Before"
                />
                <BeforeAfterSlot
                    appointmentId={appointmentId}
                    photoType="after"
                    photo={afterPhoto}
                    canUpload={canUpload}
                    label="After"
                />
            </div>

            <div className="space-y-3">
                {canUpload && (
                    <div>
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            multiple
                            className="hidden"
                            onChange={handleFilesSelected}
                            disabled={uploading}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            disabled={uploading}
                            onClick={() => inputRef.current?.click()}
                        >
                            {uploading ? <Spinner /> : <Camera />}
                            Add other photos
                        </Button>
                    </div>
                )}

                {otherPhotos.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        No other photos.
                    </p>
                )}

                {otherPhotos.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {otherPhotos.map((photo) => (
                            <div
                                key={photo.id}
                                className="group relative overflow-hidden rounded-md border"
                            >
                                <a
                                    href={
                                        show({
                                            appointment: appointmentId,
                                            photo: photo.id,
                                        }).url
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <img
                                        src={
                                            show({
                                                appointment: appointmentId,
                                                photo: photo.id,
                                            }).url
                                        }
                                        alt={photo.original_filename}
                                        loading="lazy"
                                        className="aspect-square w-full object-cover"
                                    />
                                </a>
                                <div className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1 text-xs text-white">
                                    {formatSize(photo.size_bytes)}
                                    {photo.uploaded_by
                                        ? ` · ${photo.uploaded_by.name}`
                                        : ''}
                                </div>
                                {photo.can.delete && (
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="icon"
                                        className="absolute top-1 right-1 size-7"
                                        onClick={() => setPendingDelete(photo)}
                                        data-test={`delete-photo-${photo.id}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                        <span className="sr-only">Delete</span>
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Dialog
                open={pendingDelete !== null}
                onOpenChange={(open) => !open && setPendingDelete(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete this photo?</DialogTitle>
                        <DialogDescription>
                            This action is permanent.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                Back
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            {deleting && <Spinner />}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
