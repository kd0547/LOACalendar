package com.guild.calendar.controller;

import com.guild.calendar.dto.CalendarsDto;
import com.guild.calendar.dto.SigninDto;
import com.guild.calendar.exception.AuthExceptionHandler;
import com.guild.calendar.exception.CalendarLimitExceededException;
import com.guild.calendar.exception.EmailDuplicateException;
import com.guild.calendar.exception.GlobalExceptionHandler;
import com.guild.calendar.jwt.CustomUserDetails;
import com.guild.calendar.service.AuthService;
import com.guild.calendar.service.CalendarService;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class WebLayerUnitTest {

    @Test
    void createCalendarBindsJsonRequestBody() throws Exception {
        AtomicReference<Long> capturedUserId = new AtomicReference<>();
        AtomicReference<CalendarsDto> capturedDto = new AtomicReference<>();

        CalendarService stubCalendarService = new CalendarService(null, null) {
            @Override
            public Long createCalendar(Long userId, CalendarsDto calendarsDto) {
                capturedUserId.set(userId);
                capturedDto.set(calendarsDto);
                return 99L;
            }
        };

        MockMvc mockMvc = MockMvcBuilders
                .standaloneSetup(new CalendarController(stubCalendarService))
                .build();

        CustomUserDetails principal = new CustomUserDetails(
                10L, "leader@guild.kr", "", List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        mockMvc.perform(post("/api/v1/calendar/create")
                        .principal(auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"subject\":\"발탄 공대\",\"description\":\"수요일 9시\"}"))
                .andExpect(status().isOk())
                .andExpect(content().string("99"));

        assertThat(capturedUserId.get()).isEqualTo(10L);
        assertThat(capturedDto.get().getSubject()).isEqualTo("발탄 공대");
        assertThat(capturedDto.get().getDescription()).isEqualTo("수요일 9시");
    }

    @Test
    void globalExceptionHandlerHandlesCalendarLimitExceeded() throws Exception {
        CalendarService stubCalendarService = new CalendarService(null, null) {
            @Override
            public Long createCalendar(Long userId, CalendarsDto calendarsDto) {
                throw new CalendarLimitExceededException("캘린더는 계정당 최대 3개까지 생성할 수 있습니다.");
            }
        };

        MockMvc mockMvc = MockMvcBuilders
                .standaloneSetup(new CalendarController(stubCalendarService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        CustomUserDetails principal = new CustomUserDetails(
                10L, "leader@guild.kr", "", List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        mockMvc.perform(post("/api/v1/calendar/create")
                        .principal(auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"subject\":\"4번째 공대\",\"description\":\"초과 테스트\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("CALENDAR_LIMIT_EXCEEDED"))
                .andExpect(jsonPath("$.message").value("캘린더는 계정당 최대 3개까지 생성할 수 있습니다."));
    }

    @Test
    void authExceptionHandlerHandlesBadCredentialsAndUsernameNotFound() throws Exception {
        AtomicInteger callCount = new AtomicInteger(0);
        AuthenticationManager stubAuthManager = authentication -> {
            if (callCount.getAndIncrement() == 0) {
                throw new BadCredentialsException("Bad credentials");
            }
            throw new UsernameNotFoundException("User not found");
        };

        MockMvc mockMvc = MockMvcBuilders
                .standaloneSetup(new AuthController(null, null, stubAuthManager))
                .setControllerAdvice(new AuthExceptionHandler())
                .build();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@b.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Bad credentials"));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"missing@b.com\",\"password\":\"pw\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("User not found"));
    }

    @Test
    void authExceptionHandlerHandlesEmailDuplicateWithConflict() throws Exception {
        AuthService stubAuthService = new AuthService(null, null) {
            @Override
            public Long join(SigninDto signinDTO) {
                throw new EmailDuplicateException("사용 중인 이메일입니다.");
            }
        };

        MockMvc mockMvc = MockMvcBuilders
                .standaloneSetup(new AuthController(stubAuthService, null, null))
                .setControllerAdvice(new AuthExceptionHandler())
                .build();

        mockMvc.perform(post("/api/v1/auth/sign-in")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"dup@b.com\",\"username\":\"nick\",\"password\":\"pw\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("사용 중인 이메일입니다."));
    }
}
