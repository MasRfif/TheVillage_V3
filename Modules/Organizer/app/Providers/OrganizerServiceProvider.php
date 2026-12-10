<?php

namespace Modules\Organizer\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class OrganizerServiceProvider extends ModuleServiceProvider
{
    protected string $name = 'Organizer';

    protected string $nameLower = 'organizer';

    protected array $providers = [
        RouteServiceProvider::class,
    ];
}
