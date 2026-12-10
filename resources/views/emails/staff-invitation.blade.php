<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Undangan Staf Acara — The Village</title>
</head>
<body style="margin:0;padding:24px;background-color:#191411;color:#F0E8E0;font-family:Inter,Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background-color:#25211F;border:1px solid rgba(200,92,0,0.28);border-radius:16px;padding:28px;">
        <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#C85C00;">
            The Village
        </p>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#F0E8E0;">
            Undangan Bergabung sebagai Staf Acara
        </h1>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#A89888;">
            Halo <strong style="color:#F0E8E0;">{{ $membership->user?->name ?? 'Rekan' }}</strong>,
            <strong style="color:#F0E8E0;">{{ $inviter->name }}</strong> mengundang Anda untuk bergabung dalam tim panitia acara berikut:
        </p>

        <div style="background-color:#2E2825;border:1px solid rgba(200,92,0,0.22);border-radius:12px;padding:16px;margin-bottom:20px;">
            <p style="margin:0 0 6px;font-size:12px;color:#A89888;">Nama Acara</p>
            <p style="margin:0 0 14px;font-size:16px;font-weight:700;color:#F0E8E0;">
                {{ $membership->event?->nama_event ?? 'Acara Desa' }}
            </p>
            <p style="margin:0 0 6px;font-size:12px;color:#A89888;">Jabatan / Jobdesk</p>
            <p style="margin:0 0 6px;font-size:15px;font-weight:700;color:#C85C00;">
                {{ $roleLabel }}
            </p>
            <p style="margin:0;font-size:13px;line-height:1.5;color:#A89888;">
                {{ $roleDescription }}
            </p>
        </div>

        <p style="margin:0 0 22px;text-align:center;">
            <a href="{{ $confirmUrl }}"
               style="display:inline-block;background-color:#C85C00;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:10px;">
                Konfirmasi Undangan Staf
            </a>
        </p>

        <p style="margin:0 0 8px;font-size:12px;color:#A89888;">
            Atau salin tautan berikut ke browser Anda:
        </p>
        <p style="margin:0;font-size:12px;word-break:break-all;color:#F0E8E0;">
            {{ $confirmUrl }}
        </p>
    </div>
</body>
</html>
