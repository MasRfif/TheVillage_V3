<?php

namespace Modules\Ticketing\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class TicketingServiceProvider extends ModuleServiceProvider
{
    protected string $name = 'Ticketing';

    protected string $nameLower = 'ticketing';

    protected array $providers = [
        RouteServiceProvider::class,
    ];
}
