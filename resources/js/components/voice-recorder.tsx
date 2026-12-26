import { Mic, RotateCcw, Square, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

type RecordedVoice = {
    file: File;
    durationSeconds: number;
};

/**
 * Lot 5 (2026-12-25) : enregistreur vocal réutilisable (demande client à la création, messagerie
 * interne d'équipe) — `MediaRecorder` du navigateur, jamais un plugin natif. La durée affichée
 * ici est purement cosmétique (compteur client), jamais une preuve — contrairement au
 * chronomètre de mission (`LiveChronometer`), qui lui repose sur un horodatage serveur.
 *
 * Bug réel trouvé et corrigé (retour terrain, 2026-12-26) : l'enregistrement en lui-même
 * fonctionnait, mais l'envoi échouait systématiquement sur mobile — le conteneur WebM/MP4
 * produit par `MediaRecorder` est souvent détecté côté serveur comme `video/webm`/`video/mp4`
 * (corrigé dans les règles `mimetypes` des contrôleurs concernés, jamais ici : ce composant ne
 * peut pas connaître ce que `finfo` décidera côté serveur). Ajouts ici : un bouton "Re-record"
 * explicite (plus seulement supprimer puis ré-enregistrer en deux étapes), et un repli "Upload an
 * audio file" toujours visible — certains navigateurs mobiles (contexte non sécurisé, permission
 * micro refusée, `MediaRecorder` absent) ne peuvent jamais enregistrer en direct.
 */
export function VoiceRecorder({
    value,
    onChange,
}: {
    value: RecordedVoice | null;
    onChange: (voice: RecordedVoice | null) => void;
}) {
    const [recording, setRecording] = useState(false);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const previewUrlRef = useRef<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
        };
    }, []);

    function setPreview(blobOrFile: Blob) {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
        }
        const url = URL.createObjectURL(blobOrFile);
        previewUrlRef.current = url;
        setPreviewUrl(url);
    }

    async function startRecording() {
        setError(null);

        if (
            typeof navigator === 'undefined' ||
            !navigator.mediaDevices?.getUserMedia ||
            typeof MediaRecorder === 'undefined'
        ) {
            setError(
                "Direct recording isn't supported on this device — upload an audio file instead.",
            );

            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            const recorder = new MediaRecorder(stream);
            chunksRef.current = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            recorder.onstop = () => {
                stream.getTracks().forEach((track) => track.stop());

                const blob = new Blob(chunksRef.current, {
                    type: recorder.mimeType || 'audio/webm',
                });
                const extension = blob.type.includes('mp4') ? 'm4a' : 'webm';
                const file = new File([blob], `voice-note.${extension}`, {
                    type: blob.type,
                });

                setPreview(blob);
                onChange({ file, durationSeconds: elapsedSeconds });
            };

            mediaRecorderRef.current = recorder;
            recorder.start();
            setRecording(true);
            setElapsedSeconds(0);
            intervalRef.current = setInterval(
                () => setElapsedSeconds((s) => s + 1),
                1000,
            );
        } catch {
            setError(
                "Couldn't access the microphone — check your browser permissions, or upload an audio file instead.",
            );
        }
    }

    function stopRecording() {
        mediaRecorderRef.current?.stop();
        setRecording(false);

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }

    function remove() {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = null;
        }
        setPreviewUrl(null);
        setError(null);
        onChange(null);
    }

    function reRecord() {
        remove();
        void startRecording();
    }

    function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) {
            return;
        }

        setError(null);
        setPreview(file);

        // Best-effort duration read — purely cosmetic, never blocks sending if it fails (some
        // mobile-recorded files report `Infinity` until the browser finishes probing them).
        const probe = document.createElement('audio');
        probe.preload = 'metadata';
        probe.src = URL.createObjectURL(file);
        probe.onloadedmetadata = () => {
            const duration = Number.isFinite(probe.duration)
                ? Math.round(probe.duration)
                : 0;
            URL.revokeObjectURL(probe.src);
            onChange({ file, durationSeconds: duration });
        };
        probe.onerror = () => {
            URL.revokeObjectURL(probe.src);
            onChange({ file, durationSeconds: 0 });
        };
    }

    if (value && previewUrl) {
        return (
            <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/40 px-3 py-2">
                    <audio controls src={previewUrl} className="h-10 flex-1" />
                </div>
                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={reRecord}
                    >
                        <RotateCcw className="size-4" />
                        Re-record
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={remove}
                    >
                        <Trash2 className="size-4" />
                        Delete
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant={recording ? 'destructive' : 'outline'}
                    size="default"
                    onClick={recording ? stopRecording : startRecording}
                >
                    {recording ? (
                        <Square className="size-4" />
                    ) : (
                        <Mic className="size-4" />
                    )}
                    {recording
                        ? `Stop (${elapsedSeconds}s)`
                        : 'Record a voice note'}
                </Button>

                {!recording && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="default"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload className="size-4" />
                        Upload an audio file
                    </Button>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={handleFileSelected}
                />
            </div>
            {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
    );
}
