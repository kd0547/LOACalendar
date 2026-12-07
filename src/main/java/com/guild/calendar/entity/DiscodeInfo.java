package com.guild.calendar.entity;

import com.guild.calendar.constant.DiscordConnectionStatus;
import com.guild.calendar.constant.DiscordIntegrationType;
import com.guild.calendar.constant.DiscordMentionType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Getter
@Setter
@ToString(exclude = {"calendar", "users", "webhookUrl"})
@Entity
public class DiscodeInfo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "calendar_id", unique = true)
    private Calendar calendar;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "users_id")
    private Users users;

    // Discord Snowflake IDs (JS 정밀도 손실 방지를 위해 String 사용)
    @Column(name = "server_owner_id", nullable = false)
    private String serverOwnerId;

    @Column(name = "discord_server_id", nullable = false)
    private String discordServerId;

    @Column(name = "channel_id", nullable = false)
    private String channelId;

    // UI 표시용 메타데이터
    private String serverName;

    private String channelName;

    // 연동 방식 및 Webhook
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DiscordIntegrationType integrationType = DiscordIntegrationType.WEBHOOK;

    @Column(length = 512)
    private String webhookUrl;

    // 레이드 알림 및 멘션 정책
    @Column(nullable = false)
    private boolean alarmEnabled = true;

    @Column(nullable = false)
    private int notifyBeforeMinutes = 30;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DiscordMentionType mentionType = DiscordMentionType.NONE;

    private String mentionRoleId;

    // 연동 상태 및 이력
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DiscordConnectionStatus status = DiscordConnectionStatus.ACTIVE;

    private LocalDateTime lastNotifiedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
