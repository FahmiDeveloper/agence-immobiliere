package tn.agenceimmo.backend.service;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tn.agenceimmo.backend.exception.BadRequestException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
public class ImageStorageService {

    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif",
            "image/avif", "avif"
    );

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    private Path root;

    @PostConstruct
    void init() {
        root = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException ex) {
            throw new IllegalStateException("Impossible de creer le dossier d'upload: " + root, ex);
        }
    }

    public String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Le fichier est vide.");
        }
        String contentType = file.getContentType() == null
                ? ""
                : file.getContentType().toLowerCase(Locale.ROOT);
        String extension = ALLOWED_TYPES.get(contentType);
        if (extension == null) {
            throw new BadRequestException("Format d'image non supporte. Utilisez JPG, PNG, WEBP, GIF ou AVIF.");
        }

        String safeFolder = folder == null ? "" : folder.replace("\\", "/").replaceAll("[^a-zA-Z0-9/_-]", "");
        Path targetDir = root.resolve(safeFolder).normalize();
        if (!targetDir.startsWith(root)) {
            throw new BadRequestException("Dossier de destination invalide.");
        }
        try {
            Files.createDirectories(targetDir);
            String filename = UUID.randomUUID() + "." + extension;
            Path target = targetDir.resolve(filename);
            try (InputStream input = file.getInputStream()) {
                Files.copy(input, target, StandardCopyOption.REPLACE_EXISTING);
            }
            String relative = root.relativize(target).toString().replace("\\", "/");
            return "/uploads/" + relative;
        } catch (IOException ex) {
            throw new IllegalStateException("Impossible d'enregistrer l'image.", ex);
        }
    }

    public void deleteQuietly(String url) {
        if (url == null || !url.startsWith("/uploads/")) {
            return;
        }
        try {
            Path target = root.resolve(url.substring("/uploads/".length())).normalize();
            if (target.startsWith(root)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ex) {
            log.warn("Impossible de supprimer le fichier {}", url, ex);
        }
    }
}
