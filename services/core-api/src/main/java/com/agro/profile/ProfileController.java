package com.agro.profile;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/profile")
public class ProfileController {

    private final ProfileService profiles;

    public ProfileController(ProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping
    public ProfileResponse get(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return profiles.get(authorization);
    }

    @PutMapping
    public ProfileResponse save(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ProfileRequest request) {
        return profiles.save(authorization, request);
    }
}
