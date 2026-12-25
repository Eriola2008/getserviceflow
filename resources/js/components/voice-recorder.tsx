import { Mic, Square, Trash2 } from 'lucide-react';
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

    useEffect(() => {
        return () => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
        };
    }, []);

    async function startRecording() {
        setError(null);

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

                if (previewUrlRef.current) {
                    URL.revokeObjectURL(previewUrlRef.current);
                }
                const url = URL.createObjectURL(blob);
                previewUrlRef.current = url;
                setPreviewUrl(url);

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
                "Couldn't access the microphone — check your browser permissions.",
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
        onChange(null);
    }

    if (value && previewUrl) {
        return (
            <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/40 px-3 py-2">
                <audio controls src={previewUrl} className="h-9 flex-1" />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={remove}
                >
                    <Trash2 className="size-4" />
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-1">
            <Button
                type="button"
                variant={recording ? 'destructive' : 'outline'}
                size="sm"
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
            {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
    );
}
