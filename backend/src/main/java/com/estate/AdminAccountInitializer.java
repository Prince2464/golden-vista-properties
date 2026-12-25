package com.estate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements CommandLineRunner {
    private final AdminAccountRepository accounts;
    private final PasswordEncoder encoder;
    private final String username;
    private final String password;

    public AdminAccountInitializer(AdminAccountRepository accounts, PasswordEncoder encoder,
            @Value("${admin.username}") String username,
            @Value("${admin.password}") String password) {
        this.accounts = accounts;
        this.encoder = encoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        // Environment/config credentials are used only to create the first database account.
        if (accounts.count() == 0) {
            AdminAccount account = new AdminAccount();
            account.username = username;
            account.passwordHash = encoder.encode(password);
            accounts.save(account);
        }
    }
}
