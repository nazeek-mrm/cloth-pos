<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    private function shape(User $u): array
    {
        return [
            'id'        => $u->id,
            'name'      => $u->name,
            'email'     => $u->email,
            'phone'     => $u->phone,
            'is_active' => $u->is_active,
            'role'      => $u->getRoleNames()->first(),
        ];
    }

    public function index()
    {
        return User::with('roles')->orderBy('name')->get()->map(fn ($u) => $this->shape($u));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|string|max:120',
            'email'    => 'required|email|max:120|unique:users,email',
            'phone'    => 'nullable|string|max:20',
            'password' => 'required|string|min:8|max:100',
            'role'     => 'required|in:admin,manager,cashier',
        ]);

        $user = User::create([
            'name'      => $data['name'],
            'email'     => $data['email'],
            'phone'     => $data['phone'] ?? null,
            'password'  => $data['password'],
            'is_active' => true,
        ]);
        $user->syncRoles([$data['role']]);

        Audit::log('user_created', "Created {$data['role']} account for {$user->name} ({$user->email})", $user);

        return response()->json($this->shape($user), 201);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name'      => 'required|string|max:120',
            'email'     => ['required', 'email', 'max:120', Rule::unique('users', 'email')->ignore($user->id)],
            'phone'     => 'nullable|string|max:20',
            'password'  => 'nullable|string|min:8|max:100',
            'role'      => 'required|in:admin,manager,cashier',
            'is_active' => 'required|boolean',
        ]);

        $me = $request->user();

        if ($user->id === $me->id && ($data['role'] !== 'admin' || ! $data['is_active'])) {
            throw ValidationException::withMessages(['role' => ['You cannot remove your own admin access or deactivate yourself.']]);
        }

        $wasAdmin = $user->hasRole('admin');
        if ($wasAdmin && ($data['role'] !== 'admin' || ! $data['is_active'])) {
            $otherAdmins = User::role('admin')->where('is_active', true)->where('id', '!=', $user->id)->count();
            if ($otherAdmins === 0) {
                throw ValidationException::withMessages(['role' => ['There must be at least one active admin.']]);
            }
        }

        $fill = [
            'name'      => $data['name'],
            'email'     => $data['email'],
            'phone'     => $data['phone'] ?? null,
            'is_active' => $data['is_active'],
        ];
        if (! empty($data['password'])) {
            $fill['password'] = $data['password'];
        }

        $oldRole = $user->getRoleNames()->first();
        $user->update($fill);
        $user->syncRoles([$data['role']]);

        if (! $data['is_active'] || ! empty($data['password'])) {
            $user->tokens()->delete(); // sign them out everywhere
        }

        Audit::log('user_updated', "Updated account of {$user->name} (role {$oldRole} to {$data['role']}, active: " . ($data['is_active'] ? 'yes' : 'no') . ')', $user);

        return $this->shape($user);
    }
}
