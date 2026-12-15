package tn.agenceimmo.backend.config;

import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import tn.agenceimmo.backend.model.AppUser;
import tn.agenceimmo.backend.model.Enums.Role;
import tn.agenceimmo.backend.repository.UserRepository;

@Configuration
public class AppConfig implements WebMvcConfigurer {

    private final String uploadDir;

    public AppConfig(@Value("${app.upload-dir:uploads}") String uploadDir) {
        this.uploadDir = uploadDir;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Path.of(uploadDir).toAbsolutePath().toUri().toString();
        if (!location.endsWith("/")) location += "/";
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }

    /** Cree le compte gerant par defaut au premier demarrage (voir application.yml : app.manager-*). */
    @Bean
    CommandLineRunner seedManager(UserRepository users, PasswordEncoder encoder,
            @Value("${app.manager-email:gerant@agence-immo.tn}") String email,
            @Value("${app.manager-password:gerant123}") String password,
            @Value("${app.manager-name:Gerant}") String nom) {
        return args -> {
            if (users.count() == 0) {
                AppUser u = new AppUser();
                u.setNom(nom);
                u.setEmail(email);
                u.setPasswordHash(encoder.encode(password));
                u.setRole(Role.GERANT);
                u.setActif(true);
                users.save(u);
            }
        };
    }
}
