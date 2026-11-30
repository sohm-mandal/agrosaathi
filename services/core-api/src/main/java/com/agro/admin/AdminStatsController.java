package com.agro.admin;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/stats")
public class AdminStatsController {

    private final AdminAccess access;
    private final AdminStatsService stats;

    public AdminStatsController(AdminAccess access, AdminStatsService stats) {
        this.access = access;
        this.stats = stats;
    }

    @GetMapping("/overview")
    public AdminResponses.Overview overview(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "7") int days) {
        access.require(authorization);
        return stats.overview(days);
    }

    @GetMapping("/guides")
    public List<AdminResponses.GuideStat> guides(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "7") int days,
            @RequestParam(defaultValue = "10") int limit) {
        access.require(authorization);
        return stats.guides(days, limit);
    }

    @GetMapping("/questions")
    public List<AdminResponses.QuestionStat> questions(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "7") int days,
            @RequestParam(defaultValue = "10") int limit) {
        access.require(authorization);
        return stats.questions(days, limit);
    }

    @GetMapping("/videos")
    public List<AdminResponses.VideoStat> videos(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "7") int days,
            @RequestParam(defaultValue = "10") int limit) {
        access.require(authorization);
        return stats.videos(days, limit);
    }
}
