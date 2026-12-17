<?php

return [
    'name'           => "Ken's Collection",
    'currency'       => 'LKR',
    'tax'            => 0,
    'receipt_footer' => 'Thank you for shopping with us!',
    'address'        => 'Colombo, Sri Lanka',
    'phone'          => '',

    // 1 loyalty point for every LKR 100 spent (in cents). 1 point is worth LKR 1 when redeemed.
    'points_per_cents' => 10000,
    // Cashiers cannot give more than this percentage of the bill as discount.
    'cashier_max_discount_percent' => 10,
    // Bills older than this many days cannot be returned.
    'return_days' => 30,
    // Receives password reset codes. Empty means the code goes to the staff member's own email.
    'recovery_backup_email' => env('RECOVERY_BACKUP_EMAIL'),
];
