<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email or password is incorrect.'],
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['This account is disabled. Please contact the manager.'],
            ]);
        }

        return response()->json([
            'token' => $user->createToken('pos')->plainTextToken,
            'user'  => $this->payload($user),
        ]);
    }

    public function me(Request $request)
    {
        return response()->json($this->payload($request->user()));
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out']);
    }

    public function forgotPassword(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! $user->hasAnyRole(['admin', 'manager', 'cashier'])) {
            throw ValidationException::withMessages([
                'email' => ['Invalid User ID. Only authorized staff accounts can reset passwords.'],
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['This account is disabled. Please contact the manager.'],
            ]);
        }

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => Hash::make($code), 'created_at' => now()]
        );

        $recoveryEmail = config('shop.recovery_backup_email') ?: $user->email;
        $shopName = config('shop.name', "Ken's Collection");
        $roleName = strtoupper($user->getRoleNames()->first() ?? 'staff');
        $body = "Password reset requested for {$roleName} ({$user->email}) at {$shopName}.\n\n"
              . "Your 6-digit reset code is: {$code}\n"
              . "This code expires in 15 minutes.";

        Mail::raw($body, function ($message) use ($recoveryEmail, $shopName, $user) {
            $message->to($recoveryEmail)
                ->subject("{$shopName} POS — Password Reset Code ({$user->email})");
        });

        return response()->json([
            'message' => 'A 6-digit recovery code has been sent to the registered recovery email.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'code'     => 'required|string|size:6',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $data['email'])
            ->first();

        if (! $record || now()->subMinutes(15)->gt($record->created_at) || ! Hash::check($data['code'], $record->token)) {
            throw ValidationException::withMessages([
                'code' => ['Invalid or expired reset code.'],
            ]);
        }

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! $user->hasAnyRole(['admin', 'manager', 'cashier']) || ! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Invalid or disabled staff account.'],
            ]);
        }

        $user->password = $data['password'];
        $user->save();

        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();

        return response()->json(['message' => 'Password updated successfully. You can sign in now.']);
    }

    private function payload(User $user): array
    {
        return [
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
            'role'  => $user->getRoleNames()->first(),
        ];
    }
}
