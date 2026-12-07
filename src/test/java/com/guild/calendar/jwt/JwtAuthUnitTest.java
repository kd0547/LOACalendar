package com.guild.calendar.jwt;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.guild.calendar.constant.Role;
import com.guild.calendar.entity.Users;
import com.guild.calendar.repository.UserRepository;
import com.guild.calendar.service.CustomUserDetailService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.lang.reflect.Proxy;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class JwtAuthUnitTest {

    private static final String TEST_SECRET =
            "h4PJIk1VKIn9PTBrw5dn8e7XCCA2CwPBZvw8MI0ZKJbi8i9ezQMtBKC25yCzZYyAy3gfr75GcIWpDkKWPbcvoM6mz3U5HA95B0h7HTGffPPKB7SQGmywL4hgB9seDteKmrKi140uxe413u48Nyho5BEsP12gMKTY6XxeKy7marvK0dgCeSJsZJBFvI1L84WdhZL0";

    @Test
    void generateAndParseTokenRestoresCustomUserDetailsPrincipal() {
        JwtTokenProvider provider = new JwtTokenProvider(TEST_SECRET);
        CustomUserDetails userDetails = new CustomUserDetails(
                42L,
                "user@example.com",
                "encoded-password",
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
        Authentication inputAuth = new UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.getAuthorities()
        );

        String token = provider.generateToken(inputAuth);
        assertThat(provider.validateToken(token)).isTrue();

        Authentication parsedAuth = provider.getAuthentication(token);
        assertThat(parsedAuth.getPrincipal()).isInstanceOf(CustomUserDetails.class);

        CustomUserDetails parsedPrincipal = (CustomUserDetails) parsedAuth.getPrincipal();
        assertThat(parsedPrincipal.getId()).isEqualTo(42L);
        assertThat(parsedPrincipal.getEmail()).isEqualTo("user@example.com");
        assertThat(parsedPrincipal.getUsername()).isEqualTo("user@example.com");
        assertThat(parsedAuth.getAuthorities())
                .extracting("authority")
                .containsExactly("ROLE_USER");
    }

    @Test
    void customUserDetailServiceSetsEmailNotNickname() {
        Users user = new Users(7L);
        user.setEmail("player@lostark.kr");
        user.setUsername("모코코");
        user.setPassword("hashed");
        user.setRole(Role.USER);

        UserRepository userRepository = (UserRepository) Proxy.newProxyInstance(
                UserRepository.class.getClassLoader(),
                new Class<?>[]{UserRepository.class},
                (proxy, method, args) -> {
                    if ("findByEmail".equals(method.getName()) && "player@lostark.kr".equals(args[0])) {
                        return Optional.of(user);
                    }
                    return Optional.empty();
                }
        );

        CustomUserDetailService service = new CustomUserDetailService(userRepository);
        CustomUserDetails loaded = (CustomUserDetails) service.loadUserByUsername("player@lostark.kr");

        assertThat(loaded.getId()).isEqualTo(7L);
        assertThat(loaded.getEmail()).isEqualTo("player@lostark.kr");
        assertThat(loaded.getUsername()).isEqualTo("player@lostark.kr");
    }

    @Test
    void authenticationEntryPointSerializesErrorResponseWithLocalDateTime() throws Exception {
        ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
        JwtAuthenticationEntryPoint entryPoint = new JwtAuthenticationEntryPoint(objectMapper);

        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();

        entryPoint.commence(request, response, new BadCredentialsException("인증 실패"));

        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getContentAsString()).contains("Unauthorized");
        assertThat(response.getContentAsString()).contains("인증 실패");
    }
}
