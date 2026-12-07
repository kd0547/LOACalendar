package com.guild.calendar.service;

import com.guild.calendar.dto.CalendarsDto;
import com.guild.calendar.entity.Calendar;
import com.guild.calendar.entity.Users;
import com.guild.calendar.exception.CalendarLimitExceededException;
import com.guild.calendar.repository.CalendarRepository;
import com.guild.calendar.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CalendarService {

    private final CalendarRepository calendarRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CalendarsDto> viewCalendars(Long userId) {
        List<Calendar> calendars = calendarRepository.findByUserId(userId);

        return calendars.stream()
                .map(CalendarsDto::createCalendarDto)
                .toList();
    }

    @Transactional
    public Long createCalendar(Long userId, CalendarsDto calendarsDto) {
        Users user = userRepository.findByIdWithLock(userId) // SELECT ... FOR UPDATE
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        if (calendarRepository.countByUsersId(userId) >= user.getRole().getMaxCalendarCount()) {
            throw new CalendarLimitExceededException("캘린더는 계정당 최대 3개까지 생성할 수 있습니다.");
        }

        Calendar calendar = Calendar.createCalendar(user, calendarsDto);
        calendarRepository.save(calendar);

        return calendar.getId();
    }
}
