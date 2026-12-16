package tn.agenceimmo.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.agenceimmo.backend.domain.AppUser;
import tn.agenceimmo.backend.dto.auth.LoginRequest;
import tn.agenceimmo.backend.dto.auth.LoginResponse;
import tn.agenceimmo.backend.dto.auth.UserDto;
import tn.agenceimmo.backend.mapper.DtoMapper;
import tn.agenceimmo.backend.security.AppUserPrincipal;
import tn.agenceimmo.backend.security.JwtService;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final AppUserService appUserService;
    private final JwtService jwtService;
    private final DtoMapper mapper;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password())
        );
        AppUserPrincipal principal = (AppUserPrincipal) authentication.getPrincipal();
        AppUser user = appUserService.requireByEmail(principal.getEmail());
        String token = jwtService.generateToken(user);
        return new LoginResponse(token, "Bearer", jwtService.getExpirationSeconds(), mapper.toUser(user));
    }

    @Transactional(readOnly = true)
    public UserDto me(Authentication authentication) {
        AppUserPrincipal principal = (AppUserPrincipal) authentication.getPrincipal();
        AppUser user = appUserService.requireByEmail(principal.getEmail());
        return mapper.toUser(user);
    }
}
