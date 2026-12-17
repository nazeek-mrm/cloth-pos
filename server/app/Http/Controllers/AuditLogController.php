<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        return AuditLog::with('user:id,name')
            ->when($request->query('action'), fn ($q, $a) => $q->where('action', $a))
            ->when($search !== '', fn ($q) => $q->where('description', 'like', "%{$search}%"))
            ->when($request->query('from'), fn ($q, $d) => $q->where('created_at', '>=', $d . ' 00:00:00'))
            ->when($request->query('to'), fn ($q, $d) => $q->where('created_at', '<=', $d . ' 23:59:59'))
            ->latest('id')
            ->paginate(20);
    }

    public function actions()
    {
        return AuditLog::select('action')->distinct()->orderBy('action')->pluck('action');
    }
}
