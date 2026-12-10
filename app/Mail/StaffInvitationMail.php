<?php

namespace App\Mail;

use App\Models\EventOrganizer;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class StaffInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public EventOrganizer $membership,
        public User $inviter,
        public string $confirmUrl,
    ) {}

    public function envelope(): Envelope
    {
        $eventName = $this->membership->event?->nama_event ?? 'Acara Desa';

        return new Envelope(
            subject: "Undangan Staf Acara: {$eventName} — The Village",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.staff-invitation',
            with: [
                'roleLabel' => EventOrganizer::roleLabel($this->membership->role_event),
                'roleDescription' => EventOrganizer::roleDescription($this->membership->role_event),
            ],
        );
    }
}
