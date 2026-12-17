<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['admin', 'manager', 'cashier'] as $role) {
            Role::findOrCreate($role, 'web');
        }

        $users = [
            ['Ken Owner',    'admin@kens.lk',   'admin'],
            ['Shop Manager', 'manager@kens.lk', 'manager'],
            ['Counter One',  'cashier@kens.lk', 'cashier'],
        ];

        foreach ($users as [$name, $email, $role]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                ['name' => $name, 'password' => 'Password@123', 'is_active' => true]
            );
            $user->syncRoles([$role]);
        }
    }
}
