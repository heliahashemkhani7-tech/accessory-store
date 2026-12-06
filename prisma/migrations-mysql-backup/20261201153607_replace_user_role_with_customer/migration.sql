-- Step 1: Temporarily keep USER while adding CUSTOMER.
ALTER TABLE `user`
MODIFY `role` ENUM('USER', 'CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER';

-- Step 2: Migrate existing users.
UPDATE `user`
SET `role` = 'CUSTOMER'
WHERE `role` = 'USER';

-- Step 3: Remove the legacy USER role.
ALTER TABLE `user`
MODIFY `role` ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER';