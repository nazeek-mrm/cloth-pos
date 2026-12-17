<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

class Audit
{
    /** Writes one line to the audit trail (who did what, and when). */
    public static function log(string $action, string $description, ?Model $entity = null, array $meta = []): void
    {
        AuditLog::create([
            'user_id'     => auth()->id(),
            'action'      => $action,
            'description' => mb_substr($description, 0, 500),
            'entity_type' => $entity ? class_basename($entity) : null,
            'entity_id'   => $entity?->getKey(),
            'meta'        => $meta ?: null,
            'ip'          => request()?->ip(),
        ]);
    }
}
