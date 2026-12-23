export type StatusAset = 'dipakai' | 'cadangan' | 'dalam_perbaikan' | 'tidak_dipakai';

// Hanya titik kecil supaya tidak bersaing dengan label kondisi; teksnya yang membawa arti.
const titik: Record<StatusAset, string> = {
    dipakai: 'bg-blue-500',
    cadangan: 'bg-slate-400',
    dalam_perbaikan: 'bg-violet-500',
    tidak_dipakai: 'bg-gray-300',
};

export default function StatusAsetTeks({ status, label }: { status: StatusAset; label: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className={`size-2 shrink-0 rounded-full ${titik[status]}`} aria-hidden="true" />
            {label}
        </span>
    );
}
