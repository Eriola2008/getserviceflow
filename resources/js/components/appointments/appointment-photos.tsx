import { router } from '@inertiajs/react';
import {
    Camera,
    CheckCircle2,
    PlayCircle,
    ShieldAlert,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { destroy, show, store } from '@/routes/appointments/photos';
import { CameraCaptureDialog } from '@/components/camera-capture-dialog';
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
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatOrgDate, formatOrgTime } from '@/lib/datetime';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import type { AppointmentPhoto, AppointmentPhotoType } from '@/types';

type Props = {
    appointmentId: number;
    photos: AppointmentPhoto[];
    canUpload: boolean;
    canStart: boolean;
    canComplete: boolean;
};

function PhotoThumbnail({
    appointmentId,
    photo,
    onRequestDelete,
}: {
    appointmentId: number;
    photo: AppointmentPhoto;
    onRequestDelete: (photo: AppointmentPhoto) => void;
}) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.appointmentPhotos;

    return (
        <div className="group relative overflow-hidden rounded-md border">
            <a
                href={show({ appointment: appointmentId, photo: photo.id }).url}
                target="_blank"
                rel="noreferrer"
            >
                <img
                    src={
                        show({ appointment: appointmentId, photo: photo.id })
                            .url
                    }
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                />
            </a>
            <div className="bg-muted px-1.5 py-1 text-[11px] text-muted-foreground">
                {formatOrgDate(photo.created_at, timezone)} ·{' '}
                {formatOrgTime(photo.created_at, timezone)}
            </div>
            {photo.can.delete && (
                <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 size-7"
                    onClick={() => onRequestDelete(photo)}
                    data-test={`delete-photo-${photo.id}`}
                >
                    <Trash2 className="size-3.5" />
                    <span className="sr-only">{t.delete}</span>
                </Button>
            )}
        </div>
    );
}

/**
 * Photos Avant/Après illimitées, caméra en direct uniquement (retour terrain, 2026-12-26 —
 * remplace le slot "une seule photo" de Partie 4, puis le `<input type="file"
 * capture="environment">` qui ne bloquait pas vraiment la galerie sur desktop, voir
 * `CameraCaptureDialog`) : plus de plafond à un seul avant/après — une grille de toutes les
 * photos déjà prises pour ce type, un bouton "Take a photo"/"Take another photo" toujours
 * disponible qui ouvre la caméra en direct (jamais un sélecteur de fichiers), et une fois au
 * moins une photo prise, l'action Démarrer/Terminer directement ici — l'employé n'a jamais besoin
 * de remonter en haut de la page en plein milieu de la prise de vue. Le bouton Start/Complete
 * tout en haut de la page (`AppointmentTransitionActions`) reste la voie de secours inchangée,
 * jamais dupliquée ici au-delà de ce raccourci contextuel.
 */
function BeforeAfterGroup({
    appointmentId,
    photoType,
    photos,
    canUpload,
    label,
    onRequestDelete,
    doneAction,
}: {
    appointmentId: number;
    photoType: Exclude<AppointmentPhotoType, null>;
    photos: AppointmentPhoto[];
    canUpload: boolean;
    label: string;
    onRequestDelete: (photo: AppointmentPhoto) => void;
    doneAction: React.ReactNode | null;
}) {
    const { strings } = useAppLanguage();
    const t = strings.appointmentPhotos;
    const [cameraOpen, setCameraOpen] = useState(false);
    const [uploading, setUploading] = useState(false);

    function handleCapture(file: File) {
        setUploading(true);

        router.post(
            store(appointmentId),
            { photos: [file], photo_type: photoType },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => setUploading(false),
            },
        );
    }

    return (
        <div className="space-y-3 rounded-lg border p-3">
            <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{label}</p>
                <span className="text-xs text-muted-foreground">
                    {photos.length}{' '}
                    {photos.length === 1
                        ? t.photoCountSingular
                        : t.photoCountPlural}
                </span>
            </div>

            {photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                    {photos.map((photo) => (
                        <PhotoThumbnail
                            key={photo.id}
                            appointmentId={appointmentId}
                            photo={photo}
                            onRequestDelete={onRequestDelete}
                        />
                    ))}
                </div>
            ) : (
                <p className="text-xs text-muted-foreground">{t.noPhotoYet}</p>
            )}

            {canUpload && (
                <Button
                    type="button"
                    variant="outline"
                    className="h-auto w-full flex-col gap-1.5 py-3 whitespace-normal"
                    disabled={uploading}
                    onClick={() => setCameraOpen(true)}
                    data-test={`capture-${photoType}-photo-${appointmentId}`}
                >
                    {uploading ? <Spinner /> : <Camera />}
                    <span>
                        {photos.length > 0 ? t.takeAnotherPhoto : t.takeAPhoto}
                    </span>
                </Button>
            )}

            <CameraCaptureDialog
                open={cameraOpen}
                onOpenChange={setCameraOpen}
                title={`${label} photo`}
                onCapture={handleCapture}
                busy={uploading}
            />

            {photos.length > 0 && doneAction}
        </div>
    );
}

export function AppointmentPhotos({
    appointmentId,
    photos,
    canUpload,
    canStart,
    canComplete,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.appointmentPhotos;
    const tTransition = strings.transitionActions;
    const [pendingDelete, setPendingDelete] = useState<AppointmentPhoto | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);
    const [starting, setStarting] = useState(false);
    const [completing, setCompleting] = useState(false);
    const [completeNotes, setCompleteNotes] = useState('');
    const [processingComplete, setProcessingComplete] = useState(false);

    const beforePhotos = photos.filter(
        (photo) => photo.photo_type === 'before',
    );
    const afterPhotos = photos.filter((photo) => photo.photo_type === 'after');
    // Retour terrain (2026-12-26) : plus de troisième catégorie "Other photos" à capturer — seuls
    // Before/After illimités restent proposés. Un affichage en lecture seule (sans bouton, sans
    // texte de remplissage quand vide) reste ici UNIQUEMENT pour ne jamais faire disparaître une
    // photo générique (`photo_type` NULL) déjà déposée sur une mission réelle avant ce changement.
    const legacyOtherPhotos = photos.filter(
        (photo) => photo.photo_type === null,
    );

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

    // Démarrer reste immédiat, sans confirmation (même convention que le bouton Start tout en
    // haut de la page, voir `AppointmentTransitionActions`).
    function startAppointment() {
        setStarting(true);

        router.post(
            AppointmentController.start.url(appointmentId),
            {},
            {
                preserveScroll: true,
                onFinish: () => setStarting(false),
            },
        );
    }

    function submitComplete() {
        setProcessingComplete(true);

        router.post(
            AppointmentController.complete.url(appointmentId),
            { notes: completeNotes },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessingComplete(false);
                    setCompleting(false);
                    setCompleteNotes('');
                },
            },
        );
    }

    return (
        <div className="space-y-6">
            {canUpload && (
                <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                    {t.safetyNotice}
                </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <BeforeAfterGroup
                    appointmentId={appointmentId}
                    photoType="before"
                    photos={beforePhotos}
                    canUpload={canUpload}
                    label={t.beforeLabel}
                    onRequestDelete={setPendingDelete}
                    doneAction={
                        canStart ? (
                            <Button
                                type="button"
                                className="w-full"
                                disabled={starting}
                                onClick={startAppointment}
                                data-test={`photos-done-start-${appointmentId}`}
                            >
                                {starting ? <Spinner /> : <PlayCircle />}
                                {t.doneStartJob}
                            </Button>
                        ) : null
                    }
                />
                <BeforeAfterGroup
                    appointmentId={appointmentId}
                    photoType="after"
                    photos={afterPhotos}
                    canUpload={canUpload}
                    label={t.afterLabel}
                    onRequestDelete={setPendingDelete}
                    doneAction={
                        canComplete ? (
                            <Button
                                type="button"
                                className="w-full"
                                onClick={() => setCompleting(true)}
                                data-test={`photos-done-complete-${appointmentId}`}
                            >
                                <CheckCircle2 />
                                {t.doneFinishJob}
                            </Button>
                        ) : null
                    }
                />
            </div>

            {legacyOtherPhotos.length > 0 && (
                <div className="space-y-2">
                    <p className="text-sm font-semibold">{t.otherPhotos}</p>
                    <div className="grid grid-cols-3 gap-2">
                        {legacyOtherPhotos.map((photo) => (
                            <PhotoThumbnail
                                key={photo.id}
                                appointmentId={appointmentId}
                                photo={photo}
                                onRequestDelete={setPendingDelete}
                            />
                        ))}
                    </div>
                </div>
            )}

            <Dialog
                open={pendingDelete !== null}
                onOpenChange={(open) => !open && setPendingDelete(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.deleteThisPhoto}</DialogTitle>
                        <DialogDescription>
                            {t.actionIsPermanent}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {tTransition.back}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            {deleting && <Spinner />}
                            {t.delete}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={completing} onOpenChange={setCompleting}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{tTransition.completeTitle}</DialogTitle>
                        <DialogDescription>
                            {tTransition.completeDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="photos_complete_notes">
                            {tTransition.notes}{' '}
                            <span className="text-muted-foreground">
                                ({tTransition.optional})
                            </span>
                        </Label>
                        <Textarea
                            id="photos_complete_notes"
                            value={completeNotes}
                            onChange={(event) =>
                                setCompleteNotes(event.target.value)
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {tTransition.back}
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={processingComplete}
                            onClick={submitComplete}
                        >
                            {processingComplete && <Spinner />}
                            {tTransition.complete}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
