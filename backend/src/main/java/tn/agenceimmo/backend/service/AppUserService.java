package tn.agenceimmo.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.agenceimmo.backend.domain.AppUser;
import tn.agenceimmo.backend.domain.UserRole;
import tn.agenceimmo.backend.dto.auth.CreateUserRequest;
import tn.agenceimmo.backend.dto.auth.UserDto;
import tn.agenceimmo.backend.exception.BadRequestException;
import tn.agenceimmo.backend.exception.NotFoundException;
import tn.agenceimmo.backend.mapper.DtoMapper;
import tn.agenceimmo.backend.repository.AppUserRepository;
import tn.agenceimmo.backend.security.AppUserPrincipal;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AppUserService implements UserDetailsService {

    /** Le cahier des charges limite l'acces a 2 comptes au total : un gerant et un employe. */
    public static final int MAX_ACCOUNTS = 2;

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        AppUser user = userRepository.findByEmailIgnoreCase(username)
                .orElseThrow(() -> new UsernameNotFoundException("Compte introuvable"));
        if (!user.isActive()) {
            throw new DisabledException("Compte désactivé");
        }
        return new AppUserPrincipal(user);
    }

    @Transactional(readOnly = true)
    public AppUser requireByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NotFoundException("Compte introuvable"));
    }

    @Transactional(readOnly = true)
    public List<UserDto> findAll() {
        return userRepository.findAll().stream()
                .map(mapper::toUser)
                .toList();
    }

    @Transactional
    public UserDto createEmployee(CreateUserRequest request) {
        if (userRepository.count() >= MAX_ACCOUNTS) {
            throw new BadRequestException("La limite de 2 comptes (gérant + un employé) est atteinte.");
        }
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("Un compte utilise déjà cet e-mail.");
        }
        AppUser user = new AppUser();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.EMPLOYEE);
        user.setActive(true);
        return mapper.toUser(userRepository.save(user));
    }

    @Transactional
    public void deleteEmployee(Long id) {
        AppUser user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Compte introuvable."));
        if (user.getRole() == UserRole.MANAGER) {
            throw new BadRequestException("Le compte gérant est protégé et ne peut pas être supprimé.");
        }
        userRepository.delete(user);
    }
}
