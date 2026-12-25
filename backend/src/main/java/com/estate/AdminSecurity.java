
package com.estate;

import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpMethod;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

@Configuration
public class AdminSecurity {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService adminUser(AdminAccountRepository accounts) {
        return username -> accounts.findByUsername(username)
                .map(account -> org.springframework.security.core.userdetails.User
                        .withUsername(account.username)
                        .password(account.passwordHash)
                        .roles("ADMIN")
                        .build())
                .orElseThrow(() ->
                        new UsernameNotFoundException("Administrator account not found"));
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http) throws Exception {

        return http
                // Enable CORS processing
                .cors(Customizer.withDefaults())

                // Disable CSRF for this API
                .csrf(csrf -> csrf.disable())

                // Allow CORS preflight requests
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .anyRequest().permitAll()
                )

                // Preserve Admin authentication
                .httpBasic(Customizer.withDefaults())

                .build();
    }
}
