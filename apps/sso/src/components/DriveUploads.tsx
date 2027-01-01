export type DriveUpload = {
  id: string;
  name: string;
  folderName: string;
  status: "queued" | "uploading" | "done" | "failed";
  progress: number | null;
  error?: string;
};

export function uploadDriveFile(
  id: string,
  file: File,
  folderId: string | null,
  onProgress: (percent: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/upload");
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.floor((event.loaded / event.total) * 100));
      }
    };
    request.upload.onload = () => onProgress(100);
    request.onload = () => {
      if (request.status >= 200 && request.status < 300 && request.response?.ok) {
        resolve();
        return;
      }
      reject(new Error(request.response?.message || "Dosya yüklenemedi."));
    };
    request.onerror = request.onabort = () => {
      reject(new Error("Yükleme bağlantısı kesildi."));
    };

    const form = new FormData();
    form.append("upload_id", id);
    if (folderId) form.append("folder_id", folderId);
    form.append("file", file);
    request.send(form);
  });
}

export function DriveUploads({ uploads, onRetry, onClear }: {
  uploads: DriveUpload[];
  onRetry: () => void;
  onClear: () => void;
}) {
  if (uploads.length === 0) return null;
  const done = uploads.filter(({ status }) => status === "done").length;
  const failed = uploads.filter(({ status }) => status === "failed").length;
  const actionClass = "min-h-11 rounded-lg border border-slate-500 px-3 text-xs font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400";

  return (
    <section aria-label="Dosya yüklemeleri" className="mb-4 rounded-xl border border-[#2d3748] bg-[#222933] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-sm font-semibold">Yüklemeler</h2>
          <p role="status" className="text-xs text-slate-300">
            {done}/{uploads.length} tamamlandı{failed > 0 && ` · ${failed} başarısız`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {failed > 0 && <button type="button" className={actionClass} onClick={onRetry}>Başarısızları tekrar dene</button>}
          {done > 0 && <button type="button" className={actionClass} onClick={onClear}>Tamamlananları temizle</button>}
        </div>
      </div>
      <ul className="mt-2 max-h-52 divide-y divide-[#2d3748] overflow-y-auto">
        {uploads.map((upload) => (
          <li key={upload.id} className="grid gap-1 py-2 text-sm">
            <span className="break-all font-medium">{upload.name}</span>
            <span className="break-words text-xs text-slate-300">{upload.folderName}</span>
            {upload.status === "uploading" ? (
              <>
                <progress aria-label={`${upload.name} yükleme ilerlemesi`} max={100} value={upload.progress ?? undefined}
                  className="h-2 w-full accent-sky-400" />
                <span className="text-xs text-slate-300">
                  {upload.progress === 100 ? "Sunucu kaydediyor…" : upload.progress === null ? "Yükleniyor…" : `% ${upload.progress}`}
                </span>
              </>
            ) : (
              <span className={`break-words text-xs ${upload.status === "failed" ? "text-rose-300" : "text-slate-300"}`}>
                {upload.status === "queued" ? "Sırada" : upload.status === "done" ? "Yüklendi" : upload.error}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
